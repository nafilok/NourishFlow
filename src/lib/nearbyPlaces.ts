import type { Coordinates } from "@/types/nourish";

export interface ResolvedLocation {
  areaLabel: string;
  city: string;
  district: string;
  coordinates: Coordinates | null;
}

export interface NearbyRealPlace {
  name: string;
  category: string;
  cuisine: string;
  address: string;
  distanceKm: number;
  lat: number;
  lng: number;
  parkingHint?: string;
}

const OSM_USER_AGENT = "NourishFlow/1.1 (Personal Meal Assistant; local-app)";
const GEOCODE_TIMEOUT_MS = 4500;
const OVERPASS_TIMEOUT_MS = 6000;
const CACHE_TTL_MS = 20 * 60 * 1000; // 20 menit

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const reverseCache = new Map<string, CacheEntry<ResolvedLocation>>();
const forwardCache = new Map<string, CacheEntry<ResolvedLocation | null>>();
const nearbyCache = new Map<string, CacheEntry<NearbyRealPlace[]>>();

function getCached<T>(map: Map<string, CacheEntry<T>>, key: string): T | undefined {
  const entry = map.get(key);
  if (!entry) return undefined;
  if (Date.now() > entry.expiresAt) {
    map.delete(key);
    return undefined;
  }
  return entry.value;
}

function setCached<T>(map: Map<string, CacheEntry<T>>, key: string, value: T): void {
  if (map.size > 300) {
    const firstKey = map.keys().next().value;
    if (firstKey !== undefined) map.delete(firstKey);
  }
  map.set(key, { value, expiresAt: Date.now() + CACHE_TTL_MS });
}

function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs: number
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  return fetch(url, { ...init, signal: controller.signal }).finally(() => {
    clearTimeout(timer);
  });
}

function haversineKm(a: Coordinates, b: Coordinates): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLng * sinLng;
  return Number((2 * R * Math.asin(Math.sqrt(h))).toFixed(1));
}

function formatIndonesianArea(address: Record<string, string | undefined>): {
  areaLabel: string;
  city: string;
  district: string;
} {
  const subDistrict =
    address.suburb ||
    address.village ||
    address.neighbourhood ||
    address.quarter ||
    "";
  const district =
    address.city_district ||
    address.municipality ||
    address.town ||
    subDistrict ||
    "";
  const city =
    address.city ||
    address.county ||
    address.regency ||
    address.state_district ||
    address.town ||
    address.state ||
    "";

  const parts: string[] = [];
  for (const part of [district, city]) {
    const clean = part.trim();
    if (
      clean &&
      !parts.some((existing) => existing.toLowerCase() === clean.toLowerCase())
    ) {
      parts.push(clean);
    }
  }

  return {
    areaLabel: parts.join(", ") || address.state?.trim() || "",
    city: city.trim(),
    district: district.trim(),
  };
}

/**
 * Reverse geocoding koordinat GPS -> nama kecamatan & kota (mis. "Bogor Tengah, Kota Bogor")
 * menggunakan Nominatim OpenStreetMap (gratis, tanpa API key).
 */
export async function reverseGeocodeCoordinates(
  coords: Coordinates
): Promise<ResolvedLocation | null> {
  const key = `${coords.lat.toFixed(3)},${coords.lng.toFixed(3)}`;
  const cached = getCached(reverseCache, key);
  if (cached) return cached;

  try {
    const url = `https://nominatim.openstreetmap.org/reverse?lat=${encodeURIComponent(
      coords.lat
    )}&lon=${encodeURIComponent(
      coords.lng
    )}&format=jsonv2&zoom=14&addressdetails=1&accept-language=id`;

    const res = await fetchWithTimeout(
      url,
      {
        headers: {
          "User-Agent": OSM_USER_AGENT,
          Accept: "application/json",
        },
      },
      GEOCODE_TIMEOUT_MS
    );

    if (!res.ok) return null;
    const data = (await res.json()) as {
      address?: Record<string, string | undefined>;
      display_name?: string;
    };

    const formatted = formatIndonesianArea(data.address ?? {});
    const areaLabel =
      formatted.areaLabel ||
      (data.display_name
        ? data.display_name
            .split(",")
            .slice(0, 2)
            .map((s) => s.trim())
            .join(", ")
        : "");

    if (!areaLabel) return null;

    const resolved: ResolvedLocation = {
      areaLabel,
      city: formatted.city || areaLabel,
      district: formatted.district,
      coordinates: coords,
    };
    setCached(reverseCache, key, resolved);
    return resolved;
  } catch {
    return null;
  }
}

/**
 * Forward geocoding nama area manual (mis. "Bogor", "Tebet") -> koordinat perkiraan
 * agar tetap bisa mencari restoran nyata di sekitarnya.
 */
export async function forwardGeocodeArea(
  locationText: string
): Promise<ResolvedLocation | null> {
  const clean = locationText.trim();
  if (clean.length < 2) return null;

  const key = clean.toLowerCase();
  const cached = getCached(forwardCache, key);
  if (cached !== undefined) return cached;

  try {
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
      clean
    )}&countrycodes=id&format=jsonv2&limit=1&addressdetails=1&accept-language=id`;

    const res = await fetchWithTimeout(
      url,
      {
        headers: {
          "User-Agent": OSM_USER_AGENT,
          Accept: "application/json",
        },
      },
      GEOCODE_TIMEOUT_MS
    );

    if (!res.ok) {
      setCached(forwardCache, key, null);
      return null;
    }

    const list = (await res.json()) as Array<{
      lat?: string;
      lon?: string;
      address?: Record<string, string | undefined>;
    }>;
    const first = list[0];
    if (!first || !first.lat || !first.lon) {
      setCached(forwardCache, key, null);
      return null;
    }

    const lat = Number(first.lat);
    const lng = Number(first.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      setCached(forwardCache, key, null);
      return null;
    }

    const formatted = formatIndonesianArea(first.address ?? {});
    const resolved: ResolvedLocation = {
      areaLabel: formatted.areaLabel || clean,
      city: formatted.city || clean,
      district: formatted.district,
      coordinates: { lat, lng },
    };

    setCached(forwardCache, key, resolved);
    return resolved;
  } catch {
    return null;
  }
}

interface OverpassElement {
  type?: string;
  lat?: number;
  lon?: number;
  center?: { lat?: number; lon?: number };
  tags?: Record<string, string | undefined>;
}

const OVERPASS_ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
];

function translateCategory(amenity: string): string {
  switch (amenity) {
    case "restaurant":
      return "Restoran / Rumah Makan";
    case "cafe":
      return "Kafe / Coffee Shop";
    case "fast_food":
      return "Makanan Cepat Saji / Kedai";
    case "food_court":
      return "Food Court";
    default:
      return "Tempat Makan";
  }
}

function buildPlaceAddress(tags: Record<string, string | undefined>, fallbackArea: string): string {
  const street = tags["addr:street"]?.trim() || "";
  const suburb =
    tags["addr:suburb"]?.trim() ||
    tags["addr:district"]?.trim() ||
    tags["addr:city"]?.trim() ||
    "";
  const parts = [street, suburb].filter(Boolean);
  return parts.length > 0 ? parts.join(", ") : fallbackArea;
}

/**
 * Mengambil daftar restoran, rumah makan, kedai, dan kafe NYATA di sekitar koordinat
 * dari OpenStreetMap Overpass API (gratis, tanpa API key) dalam radius ~3 km.
 */
export async function fetchNearbyRealPlaces(
  coords: Coordinates,
  fallbackArea: string = ""
): Promise<NearbyRealPlace[]> {
  // Grid cache ~1 km agar cepat & sopan ke Overpass API
  const key = `${coords.lat.toFixed(2)},${coords.lng.toFixed(2)}`;
  const cached = getCached(nearbyCache, key);
  if (cached) {
    // Hitung ulang jarak persis terhadap titik koordinat user terbaru
    return cached
      .map((p) => ({
        ...p,
        distanceKm: haversineKm(coords, { lat: p.lat, lng: p.lng }),
      }))
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }

  const radiusMeters = 3200;
  const overpassQuery = `[out:json][timeout:5];
(
  node["amenity"~"^(restaurant|cafe|fast_food|food_court)$"]["name"](around:${radiusMeters},${coords.lat},${coords.lng});
  way["amenity"~"^(restaurant|cafe|fast_food|food_court)$"]["name"](around:${radiusMeters},${coords.lat},${coords.lng});
);
out center 90;`;

  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      const res = await fetchWithTimeout(
        endpoint,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            "User-Agent": OSM_USER_AGENT,
            Accept: "application/json",
          },
          body: `data=${encodeURIComponent(overpassQuery)}`,
        },
        OVERPASS_TIMEOUT_MS
      );

      if (!res.ok) continue;

      const data = (await res.json()) as { elements?: OverpassElement[] };
      const elements = Array.isArray(data.elements) ? data.elements : [];

      const seenNames = new Set<string>();
      const places: NearbyRealPlace[] = [];

      for (const el of elements) {
        const tags = el.tags ?? {};
        const name = tags.name?.trim();
        if (!name || name.length < 3) continue;

        const norm = name.toLowerCase();
        if (seenNames.has(norm)) continue;

        // Hindari kedai minuman murni / bar / toko non-makanan berat jika terlalu generik
        if (/^(indomaret|alfamart|alfamidi|lawson|familymart)$/i.test(name)) {
          continue;
        }

        const lat = el.lat ?? el.center?.lat;
        const lng = el.lon ?? el.center?.lon;
        if (typeof lat !== "number" || typeof lng !== "number") continue;

        seenNames.add(norm);
        const amenity = tags.amenity || "restaurant";
        const cuisine = (tags.cuisine || "")
          .replace(/;/g, ", ")
          .replace(/_/g, " ")
          .trim();

        const parkingTag = tags.parking || tags["parking:lane"] || "";
        const parkingHint = parkingTag
          ? `info parkir OSM: ${parkingTag}`
          : undefined;

        places.push({
          name: name.slice(0, 80),
          category: translateCategory(amenity),
          cuisine: cuisine.slice(0, 60),
          address: buildPlaceAddress(tags, fallbackArea).slice(0, 90),
          distanceKm: haversineKm(coords, { lat, lng }),
          lat,
          lng,
          parkingHint,
        });
      }

      // Urutkan terdekat & ambil keragaman (prioritaskan restoran/rumah makan & kafe beragam, maks 36)
      places.sort((a, b) => a.distanceKm - b.distanceKm);

      const restaurants = places.filter((p) => p.category !== "Kafe / Coffee Shop");
      const cafes = places.filter((p) => p.category === "Kafe / Coffee Shop");
      const balanced = [...restaurants.slice(0, 26), ...cafes.slice(0, 10)].sort(
        (a, b) => a.distanceKm - b.distanceKm
      );

      setCached(nearbyCache, key, balanced);
      return balanced;
    } catch {
      continue;
    }
  }

  return [];
}

/**
 * Menyelesaikan konteks lokasi secara lengkap dari kombinasi coordinates dan/atau locationText:
 * 1. Menerjemahkan koordinat GPS ke nama kecamatan/kota (mis. "Bogor Tengah, Kota Bogor")
 * 2. Atau mem-forward-geocode teks lokasi manual ke koordinat
 * 3. Mengambil daftar tempat makan nyata di sekitar koordinat tersebut
 */
export async function resolveLocationAndNearbyPlaces(
  locationText: string,
  coordinates?: Coordinates | null
): Promise<{
  resolvedArea: string;
  city: string;
  effectiveCoordinates: Coordinates | null;
  nearbyPlaces: NearbyRealPlace[];
}> {
  let resolvedArea = locationText.trim();
  let city = resolvedArea;
  let effectiveCoordinates: Coordinates | null = coordinates ?? null;

  if (coordinates) {
    const rev = await reverseGeocodeCoordinates(coordinates);
    if (rev) {
      city = rev.city || rev.areaLabel;
      // Jika user tidak mengetik teks manual, pakai hasil reverse geocode sebagai area utama
      if (!resolvedArea) {
        resolvedArea = rev.areaLabel;
      } else if (
        rev.city &&
        !resolvedArea.toLowerCase().includes(rev.city.toLowerCase())
      ) {
        resolvedArea = `${resolvedArea} (${rev.areaLabel})`;
      }
    }
  } else if (resolvedArea) {
    const fwd = await forwardGeocodeArea(resolvedArea);
    if (fwd) {
      effectiveCoordinates = fwd.coordinates;
      city = fwd.city || resolvedArea;
      if (
        fwd.areaLabel &&
        fwd.areaLabel.length > resolvedArea.length &&
        fwd.areaLabel.toLowerCase().includes(resolvedArea.toLowerCase())
      ) {
        resolvedArea = fwd.areaLabel;
      }
    }
  }

  const nearbyPlaces = effectiveCoordinates
    ? await fetchNearbyRealPlaces(effectiveCoordinates, resolvedArea)
    : [];

  return {
    resolvedArea,
    city,
    effectiveCoordinates,
    nearbyPlaces,
  };
}
