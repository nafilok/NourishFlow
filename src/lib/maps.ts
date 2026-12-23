/**
 * Membentuk deep link Google Maps Search gratis tanpa API Key.
 * - Jika user mengisi nama area/kota -> query = "<mapsQuery> <locationText>"
 * - Jika tidak diisi -> query = "<mapsQuery> terdekat"
 */
export function buildGoogleMapsSearchUrl(
  mapsQuery: string,
  locationText?: string | null
): string {
  const cleanFood = mapsQuery.trim() || "makanan hangat";
  const cleanLocation = locationText?.trim() ?? "";

  const searchQuery = cleanLocation
    ? `${cleanFood} ${cleanLocation}`
    : `${cleanFood} terdekat`;

  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    searchQuery
  )}`;
}
