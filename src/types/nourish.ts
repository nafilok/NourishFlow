export type CyclePhase =
  | "menstruasi"
  | "folikuler"
  | "ovulasi"
  | "luteal"
  | "lewati";

export type SymptomId =
  | "kram_perut"
  | "kembung"
  | "lemas"
  | "stres_cemas"
  | "mual"
  | "pengen_manis"
  | "pengen_hangat"
  | "lapar_berat";

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface CheckInInput {
  cyclePhase: CyclePhase;
  cycleDay: number | null;
  symptoms: SymptomId[];
  customInput: string;
  allergies: string[];
  locationText: string;
  coordinates?: Coordinates | null;
}

export interface FoodRecommendation {
  name: string;
  reason: string;
  nutritionHighlight: string;
  servingTip: string;
  mapsQuery: string;
}

export type RecommendationSource = "ai" | "fallback";

export type FallbackReason =
  | "no_api_key"
  | "ai_unavailable"
  | "rate_limited"
  | "offline"
  | null;

export interface RecommendResponse {
  source: RecommendationSource;
  fallbackReason: FallbackReason;
  empathyNote: string;
  focusNutrients: string[];
  recommendations: [FoodRecommendation, FoodRecommendation, FoodRecommendation];
}

export interface CheckInRecord {
  id: string;
  createdAt: string;
  input: Omit<CheckInInput, "coordinates">;
  result: RecommendResponse;
}

export interface FavoriteFood {
  id: string;
  savedAt: string;
  name: string;
  reason: string;
  nutritionHighlight: string;
  servingTip: string;
  mapsQuery: string;
  locationText?: string;
}

export interface UserPreferences {
  allergies: string[];
  customAvoidances: string[];
  defaultLocationText: string;
}
