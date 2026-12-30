export type ProfileMode = "general" | "cycle";

export type DailyFocus =
  | "bingung_makan"
  | "aktivitas_padat"
  | "pemulihan"
  | "olahraga"
  | "comfort_food"
  | "lewati";

export type CyclePhase =
  | "menstruasi"
  | "folikuler"
  | "ovulasi"
  | "luteal"
  | "lewati";

export type SymptomId =
  | "kram_perut"
  | "perut_sensitif"
  | "kembung"
  | "lemas"
  | "butuh_fokus"
  | "stres_cemas"
  | "mual"
  | "pengen_manis"
  | "pengen_hangat"
  | "lapar_berat";

export type CarParkingStatus =
  | "ramah_mobil"
  | "terbatas"
  | "kurang_ramah"
  | "perlu_cek";

export type CooldownDays = 7 | 14 | 30;

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface RecentSelectionContext {
  name: string;
  selectedAt: string;
  daysAgo: number;
}

export interface AdaptiveContext {
  recentPromptNotes: string[];
  favoriteFoods: string[];
  recentSelections: RecentSelectionContext[];
  cooldownDays: number;
  excludeFoods: string[];
}

export interface CheckInInput {
  profileMode: ProfileMode;
  dailyFocus?: DailyFocus;
  cyclePhase: CyclePhase;
  cycleDay: number | null;
  symptoms: SymptomId[];
  customSymptoms: string[];
  customInput: string;
  allergies: string[];
  locationText: string;
  coordinates?: Coordinates | null;
  adaptiveContext?: AdaptiveContext;
}

export interface FoodRecommendation {
  name: string;
  reason: string;
  nutritionHighlight: string;
  servingTip: string;
  mapsQuery: string;
  placeName?: string;
  placeAddress?: string;
  distanceKm?: number;
  placeVerified?: boolean;
  priceRange: string;
  carParkingStatus: CarParkingStatus;
  carParkingNote: string;
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export type RecommendationSource = "ai" | "fallback";

export type FallbackReason =
  | "no_api_key"
  | "ai_unavailable"
  | "quota_exceeded"
  | "rate_limited"
  | "offline"
  | "ai_disabled"
  | null;

export interface RecommendResponse {
  source: RecommendationSource;
  fallbackReason: FallbackReason;
  fallbackMessage?: string;
  modelUsed?: string;
  resolvedArea?: string;
  nearbyPlacesCount?: number;
  grounded?: boolean;
  groundingSources?: GroundingSource[];
  empathyNote: string;
  focusNutrients: string[];
  recommendations: [FoodRecommendation, FoodRecommendation, FoodRecommendation];
}

export interface CheckInRecord {
  id: string;
  createdAt: string;
  input: Omit<CheckInInput, "coordinates" | "adaptiveContext">;
  result: RecommendResponse;
}

export interface MealSelectionRecord {
  id: string;
  foodName: string;
  normalizedName: string;
  selectedAt: string;
  placeName?: string;
  priceRange?: string;
  carParkingStatus?: CarParkingStatus;
  carParkingNote?: string;
  mapsQuery: string;
  locationText?: string;
}

export interface FavoriteFood {
  id: string;
  savedAt: string;
  name: string;
  reason: string;
  nutritionHighlight: string;
  servingTip: string;
  mapsQuery: string;
  placeName?: string;
  priceRange?: string;
  carParkingStatus?: CarParkingStatus;
  carParkingNote?: string;
  locationText?: string;
}

export interface UserPreferences {
  profileMode: ProfileMode | null;
  cooldownDays: CooldownDays;
  aiEnabled: boolean;
  allergies: string[];
  customAvoidances: string[];
  defaultLocationText: string;
}

export type ApiConnectionState =
  | "checking"
  | "ready"
  | "offline"
  | "ai_disabled"
  | "no_api_key"
  | "quota_exceeded"
  | "unavailable";

export interface ApiStatusResponse {
  configured: boolean;
  reachable: boolean;
  status: "ready" | "no_api_key" | "quota_exceeded" | "unavailable";
  model: string;
  message: string;
  retryAfterSec?: number;
  checkedAt: string;
}
