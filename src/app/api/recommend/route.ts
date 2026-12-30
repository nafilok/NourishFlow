import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI, Type } from "@google/genai";
import {
  VALID_CYCLE_PHASES,
  VALID_DAILY_FOCUSES,
  VALID_SYMPTOMS,
  getDailyFocusLabel,
  getPhaseLabel,
  getSymptomLabel,
} from "@/lib/constants";
import { generateLocalRecommendations } from "@/lib/nutritionRules";
import {
  getCandidateModels,
  isAuthOrNetworkFatalError,
  isGroundingAvailable,
  isModelAvailable,
  isNotFoundModelError,
  isQuotaOrRateLimitError,
  isTransientServerError,
  markGroundingRateLimited,
  markModelNotFound,
  markModelRateLimited,
  markModelWorking,
  parseRetryAfterMs,
} from "@/lib/geminiHealth";
import {
  resolveLocationAndNearbyPlaces,
  type NearbyRealPlace,
} from "@/lib/nearbyPlaces";
import { checkRateLimit } from "@/lib/rateLimit";
import type {
  AdaptiveContext,
  CarParkingStatus,
  CheckInInput,
  CyclePhase,
  DailyFocus,
  FoodRecommendation,
  GroundingSource,
  ProfileMode,
  RecentSelectionContext,
  RecommendResponse,
  SymptomId,
} from "@/types/nourish";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const GROUNDED_TIMEOUT_MS = 22000;
const STANDARD_TIMEOUT_MS = 14000;

const VALID_PARKING_STATUSES: CarParkingStatus[] = [
  "ramah_mobil",
  "terbatas",
  "kurang_ramah",
  "perlu_cek",
];

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "anonymous-local";
}

function sanitizeAdaptiveContext(raw: unknown): AdaptiveContext | undefined {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const obj = raw as Record<string, unknown>;

  const recentPromptNotes: string[] = [];
  if (Array.isArray(obj.recentPromptNotes)) {
    for (const item of obj.recentPromptNotes.slice(0, 8)) {
      if (typeof item === "string") {
        const clean = item.trim().slice(0, 140);
        if (clean && !recentPromptNotes.includes(clean)) {
          recentPromptNotes.push(clean);
        }
      }
    }
  }

  const favoriteFoods: string[] = [];
  if (Array.isArray(obj.favoriteFoods)) {
    for (const item of obj.favoriteFoods.slice(0, 12)) {
      if (typeof item === "string") {
        const clean = item.trim().slice(0, 80);
        if (clean && !favoriteFoods.includes(clean)) {
          favoriteFoods.push(clean);
        }
      }
    }
  }

  const recentSelections: RecentSelectionContext[] = [];
  if (Array.isArray(obj.recentSelections)) {
    for (const item of obj.recentSelections.slice(0, 20)) {
      if (item && typeof item === "object" && !Array.isArray(item)) {
        const r = item as Record<string, unknown>;
        const name = typeof r.name === "string" ? r.name.trim().slice(0, 80) : "";
        const selectedAt =
          typeof r.selectedAt === "string" ? r.selectedAt.trim().slice(0, 40) : "";
        const daysAgo =
          typeof r.daysAgo === "number" && Number.isFinite(r.daysAgo)
            ? Math.max(0, Math.min(365, Math.floor(r.daysAgo)))
            : 0;
        if (name) {
          recentSelections.push({ name, selectedAt, daysAgo });
        }
      }
    }
  }

  const rawCooldown = Number(obj.cooldownDays);
  const cooldownDays =
    Number.isFinite(rawCooldown) && rawCooldown >= 1 && rawCooldown <= 90
      ? Math.floor(rawCooldown)
      : 14;

  const excludeFoods: string[] = [];
  if (Array.isArray(obj.excludeFoods)) {
    for (const item of obj.excludeFoods.slice(0, 24)) {
      if (typeof item === "string") {
        const clean = item.trim().slice(0, 80);
        if (clean && !excludeFoods.includes(clean)) {
          excludeFoods.push(clean);
        }
      }
    }
  }

  return {
    recentPromptNotes,
    favoriteFoods,
    recentSelections,
    cooldownDays,
    excludeFoods,
  };
}

function validateAndSanitizePayload(body: unknown): CheckInInput | null {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return null;
  }

  const record = body as Record<string, unknown>;

  // profileMode (default ke "cycle" bila payload lama tidak mengirim, agar backward-compatible)
  const profileMode: ProfileMode =
    record.profileMode === "general" || record.profileMode === "cycle"
      ? record.profileMode
      : "general";

  // dailyFocus (untuk mode umum)
  let dailyFocus: DailyFocus = "bingung_makan";
  if (
    typeof record.dailyFocus === "string" &&
    VALID_DAILY_FOCUSES.includes(record.dailyFocus as DailyFocus)
  ) {
    dailyFocus = record.dailyFocus as DailyFocus;
  }

  // Validasi cyclePhase
  let cyclePhase: CyclePhase = "lewati";
  if (profileMode === "cycle") {
    const rawPhase = record.cyclePhase;
    if (
      typeof rawPhase !== "string" ||
      !VALID_CYCLE_PHASES.includes(rawPhase as CyclePhase)
    ) {
      return null;
    }
    cyclePhase = rawPhase as CyclePhase;
  }

  // Validasi cycleDay (opsional 1-45, hanya untuk mode siklus)
  let cycleDay: number | null = null;
  if (
    profileMode === "cycle" &&
    record.cycleDay !== undefined &&
    record.cycleDay !== null &&
    record.cycleDay !== ""
  ) {
    const parsedDay = Number(record.cycleDay);
    if (!Number.isInteger(parsedDay) || parsedDay < 1 || parsedDay > 45) {
      return null;
    }
    cycleDay = parsedDay;
  }

  // Validasi symptoms
  if (record.symptoms !== undefined && !Array.isArray(record.symptoms)) {
    return null;
  }
  const rawSymptoms = Array.isArray(record.symptoms) ? record.symptoms : [];
  const symptoms: SymptomId[] = [];
  for (const item of rawSymptoms) {
    if (
      typeof item === "string" &&
      VALID_SYMPTOMS.includes(item as SymptomId) &&
      !symptoms.includes(item as SymptomId)
    ) {
      symptoms.push(item as SymptomId);
    }
  }

  // Validasi customSymptoms (maks 8 item, 50 karakter per item)
  if (record.customSymptoms !== undefined && !Array.isArray(record.customSymptoms)) {
    return null;
  }
  const customSymptoms: string[] = [];
  if (Array.isArray(record.customSymptoms)) {
    for (const item of record.customSymptoms.slice(0, 8)) {
      if (typeof item === "string") {
        const clean = item.trim().slice(0, 50);
        if (
          clean &&
          !customSymptoms.some((s) => s.toLowerCase() === clean.toLowerCase())
        ) {
          customSymptoms.push(clean);
        }
      }
    }
  }

  // Validasi customInput
  if (record.customInput !== undefined && typeof record.customInput !== "string") {
    return null;
  }
  const customInput = (typeof record.customInput === "string" ? record.customInput : "")
    .trim()
    .slice(0, 400);

  // Validasi allergies
  if (record.allergies !== undefined && !Array.isArray(record.allergies)) {
    return null;
  }
  const allergies: string[] = [];
  if (Array.isArray(record.allergies)) {
    for (const item of record.allergies.slice(0, 15)) {
      if (typeof item === "string") {
        const clean = item.trim().slice(0, 40);
        if (clean && !allergies.includes(clean)) {
          allergies.push(clean);
        }
      }
    }
  }

  // Validasi locationText
  if (record.locationText !== undefined && typeof record.locationText !== "string") {
    return null;
  }
  const locationText = (typeof record.locationText === "string" ? record.locationText : "")
    .trim()
    .slice(0, 100);

  // Validasi coordinates (opsional)
  let coordinates: { lat: number; lng: number } | null = null;
  if (record.coordinates && typeof record.coordinates === "object") {
    const c = record.coordinates as Record<string, unknown>;
    if (
      typeof c.lat === "number" &&
      typeof c.lng === "number" &&
      Number.isFinite(c.lat) &&
      Number.isFinite(c.lng) &&
      c.lat >= -90 &&
      c.lat <= 90 &&
      c.lng >= -180 &&
      c.lng <= 180
    ) {
      coordinates = { lat: c.lat, lng: c.lng };
    }
  }

  const adaptiveContext = sanitizeAdaptiveContext(record.adaptiveContext);

  return {
    profileMode,
    dailyFocus: profileMode === "general" ? dailyFocus : undefined,
    cyclePhase,
    cycleDay,
    symptoms,
    customSymptoms,
    customInput,
    allergies,
    locationText,
    coordinates,
    adaptiveContext,
  };
}

interface RawGeminiPayload {
  empathyNote?: unknown;
  focusNutrients?: unknown;
  recommendations?: unknown;
}

function extractJsonString(rawText: string): string {
  const trimmed = rawText.trim();
  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fencedMatch && fencedMatch[1]) {
    return fencedMatch[1].trim();
  }
  const firstBrace = trimmed.indexOf("{");
  const lastBrace = trimmed.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }
  return trimmed;
}

function normalizeParkingStatus(value: unknown, note: string): CarParkingStatus {
  if (
    typeof value === "string" &&
    VALID_PARKING_STATUSES.includes(value as CarParkingStatus)
  ) {
    return value as CarParkingStatus;
  }
  const lower = note.toLowerCase();
  if (/luas|mall|ruko|ramah mobil|parkiran khusus|valet|mudah/.test(lower)) {
    return "ramah_mobil";
  }
  if (/sempit|gang|tidak ada parkir|susah mobil|motor saja|kurang ramah/.test(lower)) {
    return "kurang_ramah";
  }
  if (/terbatas|pinggir jalan|bahu jalan|paralel/.test(lower)) {
    return "terbatas";
  }
  return "perlu_cek";
}

function parseAndValidateGeminiResponse(
  rawText: string,
  grounded: boolean,
  modelUsed: string,
  groundingSources?: GroundingSource[]
): RecommendResponse | null {
  try {
    const jsonText = extractJsonString(rawText);
    const parsed = JSON.parse(jsonText) as RawGeminiPayload;
    if (!parsed || typeof parsed !== "object") return null;

    if (!Array.isArray(parsed.recommendations) || parsed.recommendations.length < 3) {
      return null;
    }

    const validRecs: FoodRecommendation[] = [];
    for (const item of parsed.recommendations.slice(0, 3)) {
      if (!item || typeof item !== "object") return null;
      const r = item as Record<string, unknown>;
      const name = typeof r.name === "string" ? r.name.trim() : "";
      const reason = typeof r.reason === "string" ? r.reason.trim() : "";
      const nutritionHighlight =
        typeof r.nutritionHighlight === "string" ? r.nutritionHighlight.trim() : "";
      const servingTip = typeof r.servingTip === "string" ? r.servingTip.trim() : "";
      const mapsQuery = typeof r.mapsQuery === "string" ? r.mapsQuery.trim() : "";
      const rawPlaceName = typeof r.placeName === "string" ? r.placeName.trim() : "";
      const priceRange =
        typeof r.priceRange === "string" && r.priceRange.trim().length > 0
          ? r.priceRange.trim()
          : "Kisaran Rp25.000 – Rp55.000 / porsi";
      const carParkingNote =
        typeof r.carParkingNote === "string" && r.carParkingNote.trim().length > 0
          ? r.carParkingNote.trim()
          : "Kondisi parkir mobil bervariasi; cek ulasan Google Maps untuk cabang terdekat.";
      const carParkingStatus = normalizeParkingStatus(r.carParkingStatus, carParkingNote);

      if (!name || !reason || !nutritionHighlight || !servingTip || !mapsQuery) {
        return null;
      }

      const cleanPlace =
        rawPlaceName && !/^(tidak ada|umum|none|n\/a|-)$/i.test(rawPlaceName)
          ? rawPlaceName.slice(0, 90)
          : undefined;

      validRecs.push({
        name: name.slice(0, 90),
        reason: reason.slice(0, 260),
        nutritionHighlight: nutritionHighlight.slice(0, 80),
        servingTip: servingTip.slice(0, 220),
        mapsQuery: mapsQuery.slice(0, 80),
        placeName: cleanPlace,
        priceRange: priceRange.slice(0, 70),
        carParkingStatus,
        carParkingNote: carParkingNote.slice(0, 170),
      });
    }

    if (validRecs.length !== 3) return null;

    const empathyNote =
      typeof parsed.empathyNote === "string" && parsed.empathyNote.trim().length > 0
        ? parsed.empathyNote.trim().slice(0, 280)
        : "Ini 3 pilihan makanan yang nyaman dan pas untuk kondisimu hari ini.";

    const focusNutrients = Array.isArray(parsed.focusNutrients)
      ? parsed.focusNutrients
          .filter((n): n is string => typeof n === "string" && n.trim().length > 0)
          .map((n) => n.trim().slice(0, 45))
          .slice(0, 3)
      : ["Nutrisi Seimbang", "Hidrasi Nyaman"];

    return {
      source: "ai",
      fallbackReason: null,
      modelUsed,
      grounded,
      groundingSources:
        groundingSources && groundingSources.length > 0 ? groundingSources : undefined,
      empathyNote,
      focusNutrients: focusNutrients.length > 0 ? focusNutrients : ["Nutrisi Seimbang"],
      recommendations: validRecs as [
        FoodRecommendation,
        FoodRecommendation,
        FoodRecommendation,
      ],
    };
  } catch {
    return null;
  }
}

function extractGroundingSources(response: unknown): GroundingSource[] {
  const sources: GroundingSource[] = [];
  const seen = new Set<string>();
  try {
    const resp = response as {
      candidates?: Array<{
        groundingMetadata?: {
          groundingChunks?: Array<{
            web?: { title?: string; uri?: string };
            maps?: { title?: string; uri?: string };
          }>;
        };
      }>;
    };
    const chunks = resp.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
    for (const chunk of chunks) {
      const target = chunk.maps?.uri ? chunk.maps : chunk.web;
      if (target?.uri && !seen.has(target.uri)) {
        seen.add(target.uri);
        sources.push({
          title: (target.title || "Referensi Tempat").trim().slice(0, 80),
          uri: target.uri,
        });
      }
      if (sources.length >= 4) break;
    }
  } catch {
    // noop
  }
  return sources;
}

interface LocationEnrichment {
  resolvedArea: string;
  city: string;
  nearbyPlaces: NearbyRealPlace[];
}

function normalizePlaceNameForMatch(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9\s]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function findMatchingNearbyPlace(
  candidateName: string,
  nearbyPlaces: NearbyRealPlace[]
): NearbyRealPlace | null {
  const normCandidate = normalizePlaceNameForMatch(candidateName);
  if (normCandidate.length < 3) return null;

  // 1. Cocok exact setelah normalisasi
  for (const place of nearbyPlaces) {
    if (normalizePlaceNameForMatch(place.name) === normCandidate) {
      return place;
    }
  }

  // 2. Cocok substring kuat (mis. AI menambahkan sedikit kata lokasi di belakang nama asli)
  for (const place of nearbyPlaces) {
    const normPlace = normalizePlaceNameForMatch(place.name);
    if (
      normPlace.length >= 4 &&
      (normCandidate.includes(normPlace) || normPlace.includes(normCandidate))
    ) {
      return place;
    }
  }

  return null;
}

function verifyAndEnrichRecommendations(
  response: RecommendResponse,
  locationData: LocationEnrichment
): RecommendResponse {
  const { resolvedArea, city, nearbyPlaces } = locationData;
  const areaAnchor = city || resolvedArea;

  const verifiedRecs = response.recommendations.map((rec): FoodRecommendation => {
    // Jika kita punya daftar tempat makan nyata di sekitar koordinat user,
    // verifikasi ketat agar TIDAK ADA restoran halusinasi atau dari kota lain!
    if (nearbyPlaces.length > 0) {
      if (rec.placeName) {
        const matched = findMatchingNearbyPlace(rec.placeName, nearbyPlaces);
        if (matched) {
          return {
            ...rec,
            placeName: matched.name,
            placeAddress: matched.address || resolvedArea || undefined,
            distanceKm: matched.distanceKm,
            placeVerified: true,
            mapsQuery: areaAnchor
              ? `${matched.name} ${areaAnchor}`
              : matched.name,
          };
        }

        // Nama tempat yang dikembalikan AI tidak ada di daftar tempat nyata sekitar lokasi user:
        // kosongkan placeName agar tidak menampilkan tempat halusinasi / luar kota.
        return {
          ...rec,
          placeName: undefined,
          placeAddress: undefined,
          distanceKm: undefined,
          placeVerified: false,
        };
      }
      return {
        ...rec,
        placeVerified: false,
      };
    }

    // Jika daftar OSM kosong dan tidak ada grounding live, jangan izinkan AI mengarang nama warung acak
    if (!response.grounded && rec.placeName) {
      return {
        ...rec,
        placeName: undefined,
        placeVerified: false,
      };
    }

    return rec;
  });

  return {
    ...response,
    resolvedArea: resolvedArea || undefined,
    nearbyPlacesCount: nearbyPlaces.length,
    recommendations: verifiedRecs as [
      FoodRecommendation,
      FoodRecommendation,
      FoodRecommendation,
    ],
  };
}

function buildPrompts(
  input: CheckInInput,
  locationData: LocationEnrichment
): {
  userPrompt: string;
  systemInstruction: string;
} {
  const presetSymptoms = input.symptoms.map((s) => getSymptomLabel(s));
  const allSymptoms = [...presetSymptoms, ...input.customSymptoms];
  const symptomsText =
    allSymptoms.length > 0
      ? allSymptoms.join(", ")
      : "Tidak ada gejala spesifik yang dipilih";

  const allergiesText =
    input.allergies.length > 0
      ? input.allergies.join(", ")
      : "Tidak ada alergi/pantangan tersimpan";

  const adaptive = input.adaptiveContext;
  const cooldownDays = adaptive?.cooldownDays ?? 14;
  const recentlyEatenInCooldown = (adaptive?.recentSelections ?? []).filter(
    (s) => s.daysAgo < cooldownDays
  );
  const olderSelections = (adaptive?.recentSelections ?? []).filter(
    (s) => s.daysAgo >= cooldownDays
  );

  const locationContext = locationData.resolvedArea
    ? `${locationData.resolvedArea}${
        input.coordinates
          ? ` (koordinat GPS: ${input.coordinates.lat}, ${input.coordinates.lng})`
          : ""
      }`
    : input.coordinates
      ? `Koordinat GPS (${input.coordinates.lat}, ${input.coordinates.lng}), Indonesia`
      : "Indonesia (lokasi belum diisi pengguna)";

  const contextLines: string[] = [
    `Kondisi pengguna saat ini:`,
    `- Mode profil: ${input.profileMode === "cycle" ? "Pelacakan Siklus" : "Umum (Universal semua gender — JANGAN bahas menstruasi/siklus)"}`,
  ];

  if (input.profileMode === "cycle") {
    const phaseText =
      input.cyclePhase === "lewati"
        ? "Tidak memilih fase siklus"
        : `${getPhaseLabel(input.cyclePhase)}${input.cycleDay ? ` (Hari ke-${input.cycleDay})` : ""}`;
    contextLines.push(`- Fase siklus menstruasi: ${phaseText}`);
  } else {
    contextLines.push(`- Fokus / situasi hari ini: ${getDailyFocusLabel(input.dailyFocus)}`);
  }

  contextLines.push(
    `- Mood & gejala fisik (termasuk yang ditulis sendiri oleh pengguna): ${symptomsText}`,
    `- Alergi / pantangan (WAJIB DIHINDARI): ${allergiesText}`,
    `- Catatan tambahan hari ini: ${input.customInput || "Tidak ada catatan tambahan"}`,
    `- Lokasi/Area pengguna SAAT INI: ${locationContext}`
  );

  if (locationData.nearbyPlaces.length > 0) {
    contextLines.push(
      ``,
      `Daftar TEMPAT MAKAN NYATA di sekitar lokasi pengguna (radius ~3 km dari data peta OpenStreetMap, urut dari terdekat):`
    );
    locationData.nearbyPlaces.slice(0, 32).forEach((place, idx) => {
      const details = [
        place.category,
        place.cuisine ? `masakan: ${place.cuisine}` : "",
        place.address ? place.address : "",
        `~${place.distanceKm} km`,
        place.parkingHint || "",
      ]
        .filter(Boolean)
        .join(" · ");
      contextLines.push(`${idx + 1}. ${place.name} (${details})`);
    });
  }

  if (adaptive) {
    contextLines.push(``, `Memori Adaptif Pengguna (gunakan agar rekomendasi personal & tidak membosankan):`);
    if (recentlyEatenInCooldown.length > 0) {
      contextLines.push(
        `- BARU DIPILIH dalam ${cooldownDays} hari terakhir (HINDARI rekomendasi menu yang sama/terlalu mirip): ${recentlyEatenInCooldown
          .map((s) => `${s.name} (${s.daysAgo === 0 ? "hari ini" : `${s.daysAgo} hari lalu`})`)
          .join("; ")}`
      );
    }
    if (adaptive.excludeFoods.length > 0) {
      contextLines.push(
        `- SUDAH DITAMPILKAN sebelumnya pada sesi ini (WAJIB berikan 3 menu BERBEDA dari daftar ini): ${adaptive.excludeFoods.join(", ")}`
      );
    }
    if (adaptive.favoriteFoods.length > 0) {
      contextLines.push(
        `- Menu favorit pengguna (jadikan referensi selera; boleh direkomendasikan kembali HANYA jika tidak masuk daftar baru dipilih ${cooldownDays} hari terakhir): ${adaptive.favoriteFoods.join(", ")}`
      );
    }
    if (olderSelections.length > 0) {
      contextLines.push(
        `- Pernah dipilih lebih dari ${cooldownDays} hari lalu (sudah aman direkomendasikan lagi jika cocok): ${olderSelections
          .map((s) => `${s.name} (${s.daysAgo} hari lalu)`)
          .join("; ")}`
      );
    }
    if (adaptive.recentPromptNotes.length > 0) {
      contextLines.push(
        `- Pola riwayat catatan prompt sebelumnya (referensi selera umum, utamakan catatan hari ini bila bertentangan): ${adaptive.recentPromptNotes.join(" | ")}`
      );
    }
  }

  contextLines.push(
    ``,
    `Tugas:`,
    `Berikan TEPAT 3 rekomendasi makanan berbeda yang realistis dan cocok dengan kondisi, gejala, serta area lokasi pengguna (${locationData.resolvedArea || "Indonesia"}).`,
    locationData.nearbyPlaces.length > 0
      ? `PENTING UNTUK NAMA TEMPAT (placeName): Prioritaskan memilih menu yang bisa dibeli di tempat makan NYATA dari daftar di atas dan tulis nama tempatnya PERSIS seperti di daftar pada field "placeName". Jika ada menu terbaik yang tempatnya tidak ada di daftar, WAJIB kosongkan "placeName" (""). DILARANG KERAS mengarang nama tempat makan atau menyebut tempat dari kota lain!`
      : `PENTING UNTUK NAMA TEMPAT (placeName): Karena daftar tempat peta belum tersedia, WAJIB kosongkan "placeName" ("") — JANGAN mengarang nama warung/restoran fiktif atau tempat di kota lain. Fokus rekomendasikan nama menu spesifik yang mudah ditemukan di sekitar ${locationData.resolvedArea || "area pengguna"}.`,
    `Sertakan juga estimasi "priceRange" per porsi/orang yang realistis di area tersebut, serta kondisi parkiran mobil yang masuk akal pada "carParkingStatus" dan "carParkingNote".`
  );

  const systemInstruction = [
    "Kamu adalah asisten pendamping pilihan makanan & nutrisi harian yang hangat, praktis, dan inklusif untuk semua gender berbahasa Indonesia di aplikasi NourishFlow.",
    "Aturan wajib:",
    "1. Gunakan bahasa Indonesia yang natural, ramah, dan netral gender (kecuali pengguna memilih mode siklus menstruasi).",
    "2. Rekomendasi bersifat edukatif untuk kenyamanan harian; JANGAN pernah memberi diagnosis medis atau menyarankan obat/suplemen dosis klinis.",
    "3. Hormati secara KETAT seluruh alergi, pantangan, preferensi tidak pedas, diet vegetarian, budget, serta gejala yang ditulis sendiri oleh pengguna.",
    "4. Hormati memori adaptif: hindari menu yang baru dipilih dalam masa jeda anti-bosan dan hindari daftar menu yang sudah ditampilkan sebelumnya.",
    "5. Berikan TEPAT 3 rekomendasi beragam sesuai kondisi & lokasi pengguna.",
    "6. ANTI-HALUSINASI TEMPAT MAKAN: Field `placeName` HANYA BOLEH diisi dengan nama tempat persis dari 'Daftar TEMPAT MAKAN NYATA di sekitar lokasi pengguna' yang cocok dengan menunya. Jika tidak ada yang cocok di daftar atau daftar kosong, WAJIB isi `placeName` dengan string kosong `\"\"`. JANGAN PERNAH mengarang nama restoran/depot/warung atau menyebut restoran di kota lain!",
    "7. Sertakan info praktis di setiap kartu: `priceRange` (mis. \"Rp25.000 – Rp45.000 / porsi\"), `carParkingStatus` (harus salah satu dari: \"ramah_mobil\", \"terbatas\", \"kurang_ramah\", \"perlu_cek\"), dan `carParkingNote` (1 kalimat ringkas kondisi parkir mobil).",
    "8. Field `mapsQuery`: jika `placeName` terisi, isi dengan nama tempat tersebut; jika kosong, isi kata kunci menu bersih 2-4 kata (contoh: 'soto ayam bening', 'nasi tim ayam') tanpa kata 'terdekat'.",
    "9. Kembalikan HANYA objek JSON valid tanpa narasi tambahan di luar JSON.",
  ].join("\n");

  return {
    userPrompt: contextLines.join("\n"),
    systemInstruction,
  };
}

async function callGroundedGemini(
  ai: GoogleGenAI,
  model: string,
  userPrompt: string,
  systemInstruction: string
): Promise<RecommendResponse | null> {
  const jsonFormatGuide = `
Kembalikan HANYA JSON valid dengan struktur persis seperti ini (tanpa teks lain di luar JSON):
{
  "empathyNote": "1-2 kalimat hangat berbahasa Indonesia",
  "focusNutrients": ["Fokus 1", "Fokus 2", "Fokus 3"],
  "recommendations": [
    {
      "name": "Nama menu makanan",
      "placeName": "Nama restoran/kafe spesifik di area pengguna jika ketemu, atau string kosong jika umum",
      "reason": "Alasan singkat 1-2 kalimat kenapa cocok dengan kondisi/gejala pengguna",
      "nutritionHighlight": "1-2 nutrisi kunci",
      "servingTip": "Saran penyajian atau cara pesan praktis",
      "priceRange": "Kisaran Rp25.000 – Rp45.000 / porsi",
      "carParkingStatus": "ramah_mobil | terbatas | kurang_ramah | perlu_cek",
      "carParkingNote": "Keterangan singkat apakah parkiran ramah mobil",
      "mapsQuery": "Kata kunci bersih atau nama tempat untuk Google Maps"
    }
  ]
}`;

  const requestPromise = ai.models.generateContent({
    model,
    contents: `${userPrompt}\n\n${jsonFormatGuide}`,
    config: {
      systemInstruction,
      temperature: 0.65,
      tools: [{ googleSearch: {} }],
    },
  });

  const timeoutPromise = new Promise<null>((resolve) => {
    setTimeout(() => resolve(null), GROUNDED_TIMEOUT_MS);
  });

  const response = await Promise.race([requestPromise, timeoutPromise]);
  if (!response || typeof response.text !== "string") {
    return null;
  }

  const sources = extractGroundingSources(response);
  return parseAndValidateGeminiResponse(response.text, sources.length > 0, model, sources);
}

async function callStructuredGemini(
  ai: GoogleGenAI,
  model: string,
  userPrompt: string,
  systemInstruction: string
): Promise<RecommendResponse | null> {
  const requestPromise = ai.models.generateContent({
    model,
    contents: userPrompt,
    config: {
      systemInstruction,
      temperature: 0.7,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        required: ["empathyNote", "focusNutrients", "recommendations"],
        properties: {
          empathyNote: {
            type: Type.STRING,
            description:
              "1-2 kalimat hangat berbahasa Indonesia yang merangkum kebutuhan tubuh pengguna hari ini.",
          },
          focusNutrients: {
            type: Type.ARRAY,
            description: "2-3 nama nutrisi atau fokus utama.",
            items: { type: Type.STRING },
          },
          recommendations: {
            type: Type.ARRAY,
            description: "Tepat 3 rekomendasi makanan yang beragam dan mudah ditemukan.",
            items: {
              type: Type.OBJECT,
              required: [
                "name",
                "placeName",
                "reason",
                "nutritionHighlight",
                "servingTip",
                "priceRange",
                "carParkingStatus",
                "carParkingNote",
                "mapsQuery",
              ],
              properties: {
                name: { type: Type.STRING },
                placeName: {
                  type: Type.STRING,
                  description:
                    "Nama tempat makan/restoran spesifik jika diketahui di area pengguna, atau string kosong jika umum.",
                },
                reason: { type: Type.STRING },
                nutritionHighlight: { type: Type.STRING },
                servingTip: { type: Type.STRING },
                priceRange: {
                  type: Type.STRING,
                  description: "Estimasi range harga per porsi, misal Rp25.000 – Rp45.000 / porsi.",
                },
                carParkingStatus: {
                  type: Type.STRING,
                  enum: ["ramah_mobil", "terbatas", "kurang_ramah", "perlu_cek"],
                },
                carParkingNote: {
                  type: Type.STRING,
                  description: "Ringkasan kondisi parkiran apakah ramah mobil.",
                },
                mapsQuery: { type: Type.STRING },
              },
            },
          },
        },
      },
    },
  });

  const timeoutPromise = new Promise<null>((resolve) => {
    setTimeout(() => resolve(null), STANDARD_TIMEOUT_MS);
  });

  const response = await Promise.race([requestPromise, timeoutPromise]);
  if (!response || typeof response.text !== "string") {
    return null;
  }

  return parseAndValidateGeminiResponse(response.text, false, model);
}

interface GeminiAttemptOutcome {
  result: RecommendResponse | null;
  quotaExceeded: boolean;
  errorDetail?: string;
}

async function fetchGeminiRecommendations(
  input: CheckInInput,
  apiKey: string,
  locationData: LocationEnrichment
): Promise<GeminiAttemptOutcome> {
  const ai = new GoogleGenAI({ apiKey });
  const candidateModels = getCandidateModels();
  const { userPrompt, systemInstruction } = buildPrompts(input, locationData);

  // Google Search Grounding di-hold secara default (hanya aktif jika GEMINI_ENABLE_GROUNDING=true)
  // agar hemat kuota Free Tier Google AI Studio dan Generative AI Structured Output selalu stabil.
  const hasLocationContext = Boolean(input.locationText.trim() || input.coordinates);
  let allowGrounding = hasLocationContext && isGroundingAvailable();

  // Prioritaskan model yang tidak sedang cooldown 429/503 dan tidak 404
  const availableModels = candidateModels.filter((m) => isModelAvailable(m));
  if (availableModels.length === 0) {
    return {
      result: null,
      quotaExceeded: true,
      errorDetail:
        "Kuota permintaan Gemini API (429 Too Many Requests) sedang dalam masa jeda. Tunggu sebentar lalu tekan Refresh API atau pakai Mode Cepat.",
    };
  }

  // Batasi maksimal 2 model per permintaan agar tidak memicu spam RPM
  const modelsToTry = availableModels.slice(0, 2);
  let hitQuota = false;
  let lastErrorDetail = "Gemini API sedang belum tersedia saat ini.";

  for (const model of modelsToTry) {
    // 1. Opsional: Google Search Grounding (hanya jika GEMINI_ENABLE_GROUNDING=true)
    if (allowGrounding) {
      allowGrounding = false;
      try {
        const grounded = await callGroundedGemini(ai, model, userPrompt, systemInstruction);
        if (grounded) {
          markModelWorking(model);
          return {
            result: verifyAndEnrichRecommendations(grounded, locationData),
            quotaExceeded: false,
          };
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        console.warn(`[NourishFlow] Grounded Gemini (${model}) gagal:`, msg);
        if (isAuthOrNetworkFatalError(msg)) {
          return {
            result: null,
            quotaExceeded: false,
            errorDetail: /fetch failed|ENOTFOUND|ECONNREFUSED|ETIMEDOUT|NETWORK/i.test(msg)
              ? "Koneksi ke server Gemini API terputus."
              : "API Key Gemini tidak valid atau ditolak server.",
          };
        }
        if (isNotFoundModelError(msg)) {
          markModelNotFound(model);
          continue;
        }
        if (isQuotaOrRateLimitError(msg)) {
          markGroundingRateLimited();
          hitQuota = true;
          lastErrorDetail =
            "Kuota pencarian live Google Search penuh (429); beralih ke Generative AI standar.";
        }
      }
    }

    // 2. Jalur Utama: Generative AI Structured JSON Output (1 panggilan langsung, cepat & hemat kuota)
    try {
      const structured = await callStructuredGemini(ai, model, userPrompt, systemInstruction);
      if (structured) {
        markModelWorking(model);
        return {
          result: verifyAndEnrichRecommendations(structured, locationData),
          quotaExceeded: false,
        };
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(`[NourishFlow] Structured Gemini (${model}) gagal:`, msg);
      if (isAuthOrNetworkFatalError(msg)) {
        return {
          result: null,
          quotaExceeded: false,
          errorDetail: /fetch failed|ENOTFOUND|ECONNREFUSED|ETIMEDOUT|NETWORK/i.test(msg)
            ? "Koneksi ke server Gemini API terputus."
            : "API Key Gemini tidak valid atau ditolak server.",
        };
      }
      if (isNotFoundModelError(msg)) {
        // Blacklist model 404 agar tidak pernah membuang request lagi
        markModelNotFound(model);
        continue;
      }
      if (isTransientServerError(msg)) {
        // 503 Service Unavailable / overloaded sementara -> jeda 30 detik & coba model fallback
        markModelRateLimited(model, 30000);
        lastErrorDetail = `Server Gemini (${model}) sedang sibuk (503). Coba lagi sebentar lagi.`;
        continue;
      }
      if (isQuotaOrRateLimitError(msg)) {
        const retryMs = parseRetryAfterMs(msg, 60000);
        markModelRateLimited(model, retryMs);
        hitQuota = true;
        const retrySec = Math.ceil(retryMs / 1000);
        lastErrorDetail = `Kuota Gemini API (429 Too Many Requests) penuh pada ${model}. Tunggu ±${retrySec} detik atau pakai Mode Cepat.`;
        continue;
      }
    }
  }

  return {
    result: null,
    quotaExceeded: hitQuota,
    errorDetail: lastErrorDetail,
  };
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Format permintaan tidak valid." },
      { status: 400 }
    );
  }

  const validatedInput = validateAndSanitizePayload(body);
  if (!validatedInput) {
    return NextResponse.json(
      { error: "Data check-in tidak valid. Periksa pilihan kondisi, fase, atau gejala." },
      { status: 400 }
    );
  }

  // Selesaikan nama area/kota dari koordinat GPS & cari tempat makan nyata di sekitarnya (OpenStreetMap gratis)
  const locationData = await resolveLocationAndNearbyPlaces(
    validatedInput.locationText,
    validatedInput.coordinates
  );

  // Cek rate limit ringan di sisi server (fallback lokal agar UX tidak putus)
  const clientIp = getClientIp(request);
  const rate = checkRateLimit(clientIp);
  if (!rate.allowed) {
    const fallback = generateLocalRecommendations(validatedInput, "rate_limited");
    fallback.resolvedArea = locationData.resolvedArea || undefined;
    fallback.fallbackMessage =
      "Batas permintaan lokal tercapai (15 permintaan/10 menit). Sementara menggunakan Mode Cepat offline.";
    return NextResponse.json(fallback, {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
        "X-RateLimit-Remaining": "0",
      },
    });
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    const fallback = generateLocalRecommendations(validatedInput, "no_api_key");
    fallback.resolvedArea = locationData.resolvedArea || undefined;
    fallback.fallbackMessage =
      "GEMINI_API_KEY belum diatur di server. Menggunakan katalog Mode Cepat lokal.";
    return NextResponse.json(fallback, {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
        "X-RateLimit-Remaining": String(rate.remaining),
      },
    });
  }

  try {
    const outcome = await fetchGeminiRecommendations(
      validatedInput,
      apiKey,
      locationData
    );
    if (outcome.result) {
      return NextResponse.json(outcome.result, {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
          "X-RateLimit-Remaining": String(rate.remaining),
        },
      });
    }

    const reason = outcome.quotaExceeded ? "quota_exceeded" : "ai_unavailable";
    const fallback = generateLocalRecommendations(validatedInput, reason);
    fallback.resolvedArea = locationData.resolvedArea || undefined;
    fallback.fallbackMessage = outcome.errorDetail;
    return NextResponse.json(fallback, {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
        "X-RateLimit-Remaining": String(rate.remaining),
      },
    });
  } catch (err) {
    console.warn(
      "[NourishFlow] Gemini API fallback aktif:",
      err instanceof Error ? err.message : "unknown error"
    );
  }

  const fallback = generateLocalRecommendations(validatedInput, "ai_unavailable");
  fallback.resolvedArea = locationData.resolvedArea || undefined;
  fallback.fallbackMessage =
    "Gemini API belum merespons saat ini. Sementara menampilkan hasil Mode Cepat lokal.";
  return NextResponse.json(fallback, {
    status: 200,
    headers: {
      "Cache-Control": "no-store",
      "X-RateLimit-Remaining": String(rate.remaining),
    },
  });
}
