/**
 * Membentuk deep link Google Maps Search gratis tanpa API Key.
 * - Jika ada nama restoran/tempat spesifik (placeName), prioritaskan nama tempat itu.
 * - Jika user mengisi nama area/kota dan belum tercantum di query -> tambahkan area.
 * - Jika tidak ada area dan tidak ada tempat spesifik -> tambahkan "terdekat".
 */
export function buildGoogleMapsSearchUrl(
  mapsQuery: string,
  locationText?: string | null,
  placeName?: string | null
): string {
  const cleanPlace = placeName?.trim() ?? "";
  const cleanFood = mapsQuery.trim() || "makanan hangat";
  const cleanLocation = locationText?.trim() ?? "";

  const baseQuery =
    cleanPlace && !cleanFood.toLowerCase().includes(cleanPlace.toLowerCase())
      ? cleanPlace
      : cleanFood;

  let searchQuery = baseQuery;
  if (cleanLocation) {
    if (!baseQuery.toLowerCase().includes(cleanLocation.toLowerCase())) {
      searchQuery = `${baseQuery} ${cleanLocation}`;
    }
  } else if (!cleanPlace) {
    searchQuery = `${baseQuery} terdekat`;
  }

  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    searchQuery
  )}`;
}
