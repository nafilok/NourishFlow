import type {
  CheckInRecord,
  FavoriteFood,
  FoodRecommendation,
  UserPreferences,
} from "@/types/nourish";

export const STORAGE_KEYS = {
  HISTORY: "nourishflow_history_v1",
  FAVORITES: "nourishflow_favorites_v1",
  PREFERENCES: "nourishflow_preferences_v1",
  INSTALL_DISMISSED: "nourishflow_install_dismissed_v1",
} as const;

const MAX_HISTORY_ITEMS = 30;

const DEFAULT_PREFERENCES: UserPreferences = {
  allergies: [],
  customAvoidances: [],
  defaultLocationText: "",
};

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

export function slugifyFoodName(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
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
  return {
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
    } catch {
      // noop
    }
  }
  return prefs;
}

export function clearAllNourishData(): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(STORAGE_KEYS.HISTORY);
    window.localStorage.removeItem(STORAGE_KEYS.FAVORITES);
    window.localStorage.removeItem(STORAGE_KEYS.PREFERENCES);
  } catch {
    // noop
  }
}
