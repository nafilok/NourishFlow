import type {
  AdaptiveContext,
  CheckInRecord,
  CooldownDays,
  FavoriteFood,
  FoodRecommendation,
  MealSelectionRecord,
  ProfileMode,
  UserPreferences,
} from "@/types/nourish";

export const STORAGE_KEYS = {
  HISTORY: "nourishflow_history_v1",
  FAVORITES: "nourishflow_favorites_v1",
  SELECTIONS: "nourishflow_selections_v1",
  PREFERENCES: "nourishflow_preferences_v1",
  INSTALL_DISMISSED: "nourishflow_install_dismissed_v1",
} as const;

export const PREFS_UPDATED_EVENT = "nourishflow:prefs-updated";

const MAX_HISTORY_ITEMS = 30;
const MAX_SELECTION_ITEMS = 120;

const DEFAULT_PREFERENCES: UserPreferences = {
  profileMode: null,
  cooldownDays: 14,
  aiEnabled: true,
  allergies: [],
  customAvoidances: [],
  defaultLocationText: "",
};

const STOP_WORDS = new Set([
  "dan",
  "atau",
  "dengan",
  "kuah",
  "hangat",
  "segar",
  "ringan",
  "bening",
  "ala",
  "warm",
  "menu",
  "porsi",
  "paket",
  "spesial",
  "bowl",
]);

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function notifyPrefsUpdated(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(PREFS_UPDATED_EVENT));
  }
}

export function slugifyFoodName(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function tokenizeFoodName(name: string): string[] {
  return name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9\s]+/g, " ")
    .split(/\s+/)
    .filter((token) => token.length >= 3 && !STOP_WORDS.has(token));
}

export function areFoodNamesSimilar(a: string, b: string): boolean {
  const slugA = slugifyFoodName(a);
  const slugB = slugifyFoodName(b);
  if (!slugA || !slugB) return false;
  if (slugA === slugB) return true;
  if (
    slugA.length >= 6 &&
    slugB.length >= 6 &&
    (slugA.includes(slugB) || slugB.includes(slugA))
  ) {
    return true;
  }

  const tokensA = tokenizeFoodName(a);
  const tokensB = tokenizeFoodName(b);
  if (tokensA.length === 0 || tokensB.length === 0) return false;

  const setB = new Set(tokensB);
  const overlap = tokensA.filter((t) => setB.has(t)).length;
  const minLen = Math.min(tokensA.length, tokensB.length);
  return minLen >= 2 ? overlap / minLen >= 0.65 : overlap >= 1 && tokensA.length === 1 && tokensB.length === 1;
}

export function getDaysAgo(isoString: string, nowMs: number = Date.now()): number {
  const parsed = Date.parse(isoString);
  if (Number.isNaN(parsed)) return 0;
  const diffMs = Math.max(0, nowMs - parsed);
  return Math.floor(diffMs / (1000 * 60 * 60 * 24));
}

export function getHistory(): CheckInRecord[] {
  if (!isBrowser()) return [];
  const data = safeParse<CheckInRecord[]>(
    window.localStorage.getItem(STORAGE_KEYS.HISTORY),
    []
  );
  return Array.isArray(data) ? data : [];
}

export function saveHistoryRecord(record: CheckInRecord): CheckInRecord[] {
  if (!isBrowser()) return [record];
  const current = getHistory();
  const next = [record, ...current].slice(0, MAX_HISTORY_ITEMS);
  try {
    window.localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(next));
  } catch {
    // Abaikan jika storage penuh / mode private terbatas
  }
  return next;
}

export function deleteHistoryRecord(id: string): CheckInRecord[] {
  if (!isBrowser()) return [];
  const next = getHistory().filter((item) => item.id !== id);
  try {
    window.localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(next));
  } catch {
    // noop
  }
  return next;
}

export function getMealSelections(): MealSelectionRecord[] {
  if (!isBrowser()) return [];
  const data = safeParse<MealSelectionRecord[]>(
    window.localStorage.getItem(STORAGE_KEYS.SELECTIONS),
    []
  );
  return Array.isArray(data) ? data : [];
}

export function recordMealSelection(
  food: FoodRecommendation,
  locationText?: string
): { selections: MealSelectionRecord[]; record: MealSelectionRecord } {
  const normalizedName = slugifyFoodName(food.name);
  const record: MealSelectionRecord = {
    id: `sel_${Date.now()}_${normalizedName.slice(0, 16)}`,
    foodName: food.name,
    normalizedName,
    selectedAt: new Date().toISOString(),
    placeName: food.placeName,
    priceRange: food.priceRange,
    carParkingStatus: food.carParkingStatus,
    carParkingNote: food.carParkingNote,
    mapsQuery: food.mapsQuery,
    locationText: locationText?.trim() || undefined,
  };

  const current = getMealSelections();
  // Cegah duplikat klik berulang di hari yang sama untuk menu identik
  const filtered = current.filter(
    (item) => !(item.normalizedName === normalizedName && getDaysAgo(item.selectedAt) === 0)
  );
  const next = [record, ...filtered].slice(0, MAX_SELECTION_ITEMS);

  if (isBrowser()) {
    try {
      window.localStorage.setItem(STORAGE_KEYS.SELECTIONS, JSON.stringify(next));
    } catch {
      // noop
    }
  }

  return { selections: next, record };
}

export function removeMealSelection(id: string): MealSelectionRecord[] {
  const next = getMealSelections().filter((item) => item.id !== id);
  if (isBrowser()) {
    try {
      window.localStorage.setItem(STORAGE_KEYS.SELECTIONS, JSON.stringify(next));
    } catch {
      // noop
    }
  }
  return next;
}

export function findLastMealSelection(
  foodName: string,
  selections?: MealSelectionRecord[]
): { record: MealSelectionRecord; daysAgo: number } | null {
  const list = selections ?? getMealSelections();
  for (const item of list) {
    if (areFoodNamesSimilar(foodName, item.foodName)) {
      return {
        record: item,
        daysAgo: getDaysAgo(item.selectedAt),
      };
    }
  }
  return null;
}

export function getFavorites(): FavoriteFood[] {
  if (!isBrowser()) return [];
  const data = safeParse<FavoriteFood[]>(
    window.localStorage.getItem(STORAGE_KEYS.FAVORITES),
    []
  );
  return Array.isArray(data) ? data : [];
}

export function isFoodFavorited(name: string, favorites?: FavoriteFood[]): boolean {
  const id = `fav_${slugifyFoodName(name)}`;
  const list = favorites ?? getFavorites();
  return list.some((item) => item.id === id);
}

export function toggleFavoriteFood(
  food: FoodRecommendation,
  locationText?: string
): { favorites: FavoriteFood[]; saved: boolean } {
  const id = `fav_${slugifyFoodName(food.name)}`;
  const current = getFavorites();
  const exists = current.some((item) => item.id === id);

  let next: FavoriteFood[];
  let saved: boolean;

  if (exists) {
    next = current.filter((item) => item.id !== id);
    saved = false;
  } else {
    const entry: FavoriteFood = {
      id,
      savedAt: new Date().toISOString(),
      name: food.name,
      reason: food.reason,
      nutritionHighlight: food.nutritionHighlight,
      servingTip: food.servingTip,
      mapsQuery: food.mapsQuery,
      placeName: food.placeName,
      priceRange: food.priceRange,
      carParkingStatus: food.carParkingStatus,
      carParkingNote: food.carParkingNote,
      locationText: locationText?.trim() || undefined,
    };
    next = [entry, ...current];
    saved = true;
  }

  if (isBrowser()) {
    try {
      window.localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(next));
    } catch {
      // noop
    }
  }

  return { favorites: next, saved };
}

export function removeFavoriteById(id: string): FavoriteFood[] {
  const next = getFavorites().filter((item) => item.id !== id);
  if (isBrowser()) {
    try {
      window.localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(next));
    } catch {
      // noop
    }
  }
  return next;
}

export function getPreferences(): UserPreferences {
  if (!isBrowser()) return DEFAULT_PREFERENCES;
  const parsed = safeParse<Partial<UserPreferences>>(
    window.localStorage.getItem(STORAGE_KEYS.PREFERENCES),
    {}
  );

  const profileMode: ProfileMode | null =
    parsed.profileMode === "general" || parsed.profileMode === "cycle"
      ? parsed.profileMode
      : null;

  const cooldownDays: CooldownDays =
    parsed.cooldownDays === 7 || parsed.cooldownDays === 14 || parsed.cooldownDays === 30
      ? parsed.cooldownDays
      : 14;

  return {
    profileMode,
    cooldownDays,
    aiEnabled: typeof parsed.aiEnabled === "boolean" ? parsed.aiEnabled : true,
    allergies: Array.isArray(parsed.allergies) ? parsed.allergies : [],
    customAvoidances: Array.isArray(parsed.customAvoidances)
      ? parsed.customAvoidances
      : [],
    defaultLocationText:
      typeof parsed.defaultLocationText === "string"
        ? parsed.defaultLocationText
        : "",
  };
}

export function savePreferences(prefs: UserPreferences): UserPreferences {
  if (isBrowser()) {
    try {
      window.localStorage.setItem(STORAGE_KEYS.PREFERENCES, JSON.stringify(prefs));
      notifyPrefsUpdated();
    } catch {
      // noop
    }
  }
  return prefs;
}

export function buildAdaptiveContext(
  history: CheckInRecord[],
  favorites: FavoriteFood[],
  selections: MealSelectionRecord[],
  cooldownDays: number,
  excludeFoods: string[] = []
): AdaptiveContext {
  const recentPromptNotes: string[] = [];
  for (const record of history.slice(0, 10)) {
    const noteParts: string[] = [];
    if (record.input.customInput?.trim()) {
      noteParts.push(record.input.customInput.trim());
    }
    if (Array.isArray(record.input.customSymptoms) && record.input.customSymptoms.length > 0) {
      noteParts.push(`gejala: ${record.input.customSymptoms.join(", ")}`);
    }
    const merged = noteParts.join(" · ").slice(0, 140);
    if (merged && !recentPromptNotes.includes(merged)) {
      recentPromptNotes.push(merged);
    }
    if (recentPromptNotes.length >= 6) break;
  }

  const favoriteFoods = favorites
    .slice(0, 12)
    .map((f) => f.name.trim())
    .filter(Boolean);

  // Deduplikasi pilihan makanan terakhir berdasarkan nama ter-normalisasi (ambil paling baru)
  const latestByFood = new Map<string, MealSelectionRecord>();
  for (const sel of selections) {
    if (!latestByFood.has(sel.normalizedName)) {
      latestByFood.set(sel.normalizedName, sel);
    }
  }

  const recentSelections = Array.from(latestByFood.values())
    .map((sel) => ({
      name: sel.foodName,
      selectedAt: sel.selectedAt,
      daysAgo: getDaysAgo(sel.selectedAt),
    }))
    .filter((item) => item.daysAgo <= Math.max(cooldownDays, 30))
    .slice(0, 20);

  const cleanExclude: string[] = [];
  for (const name of excludeFoods.slice(0, 20)) {
    const clean = name.trim().slice(0, 80);
    if (clean && !cleanExclude.includes(clean)) {
      cleanExclude.push(clean);
    }
  }

  return {
    recentPromptNotes,
    favoriteFoods,
    recentSelections,
    cooldownDays,
    excludeFoods: cleanExclude,
  };
}

export function clearAllNourishData(): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(STORAGE_KEYS.HISTORY);
    window.localStorage.removeItem(STORAGE_KEYS.FAVORITES);
    window.localStorage.removeItem(STORAGE_KEYS.SELECTIONS);
    window.localStorage.removeItem(STORAGE_KEYS.PREFERENCES);
    notifyPrefsUpdated();
  } catch {
    // noop
  }
}
