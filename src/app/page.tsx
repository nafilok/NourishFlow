"use client";

import { useCallback, useEffect, useState } from "react";
import { AiStatusBar } from "@/components/AiStatusBar";
import { AllergySheet } from "@/components/AllergySheet";
import { InstallPwaBanner } from "@/components/InstallPwaBanner";
import { LoadingWarmState } from "@/components/LoadingWarmState";
import { MedicalDisclaimer } from "@/components/MedicalDisclaimer";
import { ProfileModeGate } from "@/components/ProfileModeGate";
import { QuickCheckIn } from "@/components/QuickCheckIn";
import { RecommendationResults } from "@/components/RecommendationResults";
import { generateLocalRecommendations } from "@/lib/nutritionRules";
import {
  PREFS_UPDATED_EVENT,
  buildAdaptiveContext,
  getDaysAgo,
  getFavorites,
  getHistory,
  getMealSelections,
  getPreferences,
  recordMealSelection,
  saveHistoryRecord,
  savePreferences,
  toggleFavoriteFood,
} from "@/lib/storage";
import type {
  ApiConnectionState,
  ApiStatusResponse,
  CheckInInput,
  CheckInRecord,
  FavoriteFood,
  FoodRecommendation,
  MealSelectionRecord,
  ProfileMode,
  RecommendResponse,
  UserPreferences,
} from "@/types/nourish";

function getGreetingByHour(): string {
  const hour = new Date().getHours();
  if (hour >= 4 && hour < 11) return "Selamat pagi";
  if (hour >= 11 && hour < 15) return "Selamat siang";
  if (hour >= 15 && hour < 18) return "Selamat sore";
  return "Selamat malam";
}

export default function HomePage() {
  const [greeting, setGreeting] = useState("Halo");
  const [hydrated, setHydrated] = useState(false);
  const [preferences, setPreferences] = useState<UserPreferences>({
    profileMode: null,
    cooldownDays: 14,
    aiEnabled: true,
    allergies: [],
    customAvoidances: [],
    defaultLocationText: "",
  });
  const [favorites, setFavorites] = useState<FavoriteFood[]>([]);
  const [selections, setSelections] = useState<MealSelectionRecord[]>([]);
  const [allergySheetOpen, setAllergySheetOpen] = useState(false);

  // Status Koneksi & Gemini API
  const [connectionState, setConnectionState] =
    useState<ApiConnectionState>("checking");
  const [statusMessage, setStatusMessage] = useState(
    "Memeriksa kesiapan koneksi & Gemini API..."
  );
  const [modelName, setModelName] = useState<string | undefined>(undefined);
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);

  // State Hasil Rekomendasi
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [lastInput, setLastInput] = useState<CheckInInput | null>(null);
  const [result, setResult] = useState<RecommendResponse | null>(null);
  const [extraBatches, setExtraBatches] = useState<RecommendResponse[]>([]);
  const [selectionToast, setSelectionToast] = useState<string | null>(null);

  const checkApiStatus = useCallback(
    async (probe: boolean, aiEnabledOverride?: boolean, resetCooldown: boolean = false) => {
      const aiActive =
        aiEnabledOverride !== undefined ? aiEnabledOverride : getPreferences().aiEnabled;

      if (!aiActive) {
        setConnectionState("ai_disabled");
        setStatusMessage(
          "Mode AI dimatikan sementara. Klik 'Nyalakan AI' untuk mengaktifkan Gemini API."
        );
        setIsCheckingStatus(false);
        return;
      }

      const browserOffline =
        typeof navigator !== "undefined" && navigator.onLine === false;
      if (browserOffline) {
        setConnectionState("offline");
        setStatusMessage(
          "Perangkat sedang offline. Rekomendasi tetap berjalan cepat menggunakan katalog lokal."
        );
        setIsCheckingStatus(false);
        return;
      }

      setIsCheckingStatus(true);
      setConnectionState("checking");
      setStatusMessage(
        probe
          ? "Menghubungi & menyalakan koneksi Gemini API..."
          : "Memeriksa kesiapan Gemini API..."
      );

      try {
        const query = new URLSearchParams();
        if (probe) query.set("probe", "1");
        if (resetCooldown) query.set("reset", "1");
        const qs = query.toString();
        const res = await fetch(`/api/status${qs ? `?${qs}` : ""}`, {
          cache: "no-store",
        });
        if (!res.ok) {
          setConnectionState("unavailable");
          setStatusMessage(
            "Server status belum merespons. Coba tekan Refresh API lagi."
          );
          return;
        }

        const data = (await res.json()) as ApiStatusResponse;
        setModelName(data.model);

        if (data.status === "ready") {
          setConnectionState("ready");
          setStatusMessage(
            data.message || "AI Ready · siap menerima prompt & cek info tempat makan."
          );
        } else if (data.status === "quota_exceeded") {
          setConnectionState("quota_exceeded");
          setStatusMessage(
            data.message ||
              "Kuota Gemini API (429 Too Many Requests) sedang penuh. Tunggu ±1 menit lalu tekan Refresh API."
          );
        } else if (data.status === "no_api_key") {
          setConnectionState("no_api_key");
          setStatusMessage(
            data.message ||
              "GEMINI_API_KEY belum disetel di server. Aplikasi berjalan di Mode Cepat Offline."
          );
        } else {
          setConnectionState("unavailable");
          setStatusMessage(
            data.message ||
              "Gemini API sedang belum terjangkau. Coba tekan Refresh API atau gunakan Mode Cepat."
          );
        }
      } catch {
        setConnectionState("offline");
        setStatusMessage(
          "Koneksi jaringan terputus. Rekomendasi otomatis berjalan dalam Mode Cepat (Offline)."
        );
      } finally {
        setIsCheckingStatus(false);
      }
    },
    []
  );

  useEffect(() => {
    setGreeting(getGreetingByHour());
    const prefs = getPreferences();
    setPreferences(prefs);
    setFavorites(getFavorites());
    setSelections(getMealSelections());
    setHydrated(true);

    // Cek status konfigurasi tanpa memakan kuota probe saat mount;
    // probe ke server Gemini dijalankan saat user klik "Refresh API" atau "Nyalakan AI".
    void checkApiStatus(false, prefs.aiEnabled);

    const handlePrefsSync = () => {
      const latest = getPreferences();
      setPreferences(latest);
    };
    const handleOnline = () => {
      void checkApiStatus(true);
    };
    const handleOffline = () => {
      setConnectionState("offline");
      setStatusMessage(
        "Perangkat sedang offline. Rekomendasi tetap berjalan cepat menggunakan katalog lokal."
      );
    };

    window.addEventListener(PREFS_UPDATED_EVENT, handlePrefsSync);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener(PREFS_UPDATED_EVENT, handlePrefsSync);
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [checkApiStatus]);

  const handleSelectProfileMode = (mode: ProfileMode) => {
    const updated = savePreferences({
      ...preferences,
      profileMode: mode,
    });
    setPreferences(updated);
    setResult(null);
    setExtraBatches([]);
  };

  const handleSavePreferences = (next: UserPreferences) => {
    setPreferences(savePreferences(next));
  };

  const handleToggleAi = (enable: boolean) => {
    const updated = savePreferences({
      ...preferences,
      aiEnabled: enable,
    });
    setPreferences(updated);
    void checkApiStatus(enable, enable, enable);
  };

  const handleToggleFavorite = (food: FoodRecommendation) => {
    const { favorites: updated } = toggleFavoriteFood(
      food,
      lastInput?.locationText
    );
    setFavorites(updated);
  };

  const handleSelectMeal = (food: FoodRecommendation) => {
    const { selections: updated } = recordMealSelection(
      food,
      lastInput?.locationText
    );
    setSelections(updated);
    setSelectionToast(
      `Dicatat! "${food.name}" akan dijeda ${preferences.cooldownDays} hari agar rekomendasimu tetap bervariasi.`
    );
    window.setTimeout(() => setSelectionToast(null), 4000);
  };

  const requestRecommendations = async (
    payload: CheckInInput
  ): Promise<RecommendResponse> => {
    if (!preferences.aiEnabled) {
      await new Promise((resolve) => setTimeout(resolve, 300));
      return generateLocalRecommendations(payload, "ai_disabled");
    }

    const isOffline =
      typeof navigator !== "undefined" && navigator.onLine === false;

    if (isOffline) {
      await new Promise((resolve) => setTimeout(resolve, 360));
      return generateLocalRecommendations(payload, "offline");
    }

    try {
      const response = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        const data = (await response.json()) as RecommendResponse;
        if (
          data &&
          Array.isArray(data.recommendations) &&
          data.recommendations.length === 3
        ) {
          if (data.source === "ai") {
            setConnectionState("ready");
            if (data.modelUsed) setModelName(data.modelUsed);
            setStatusMessage(
              data.grounded
                ? `AI Ready · terhubung ke ${data.modelUsed || modelName || "Gemini"} (dengan pencarian tempat live).`
                : `AI Ready · terhubung ke ${data.modelUsed || modelName || "Gemini"}.`
            );
          } else if (data.fallbackReason === "quota_exceeded") {
            setConnectionState("quota_exceeded");
            setStatusMessage(
              data.fallbackMessage ||
                "Kuota Gemini API (429 Too Many Requests) sedang penuh di Google AI Studio. Tunggu ±1 menit lalu klik Refresh API."
            );
          } else if (data.fallbackReason === "rate_limited") {
            setConnectionState("quota_exceeded");
            setStatusMessage(
              data.fallbackMessage ||
                "Batas permintaan lokal sementara tercapai. Menampilkan hasil Mode Cepat lokal."
            );
          } else if (data.fallbackReason === "no_api_key") {
            setConnectionState("no_api_key");
            setStatusMessage(
              data.fallbackMessage ||
                "GEMINI_API_KEY belum diatur di server. Aplikasi berjalan di Mode Cepat (Offline)."
            );
          } else if (data.fallbackReason === "ai_unavailable") {
            setConnectionState("unavailable");
            setStatusMessage(
              data.fallbackMessage ||
                "Gemini API belum merespons saat ini. Klik Refresh API untuk mencoba ulang."
            );
          }
          return data;
        }
      }
      return generateLocalRecommendations(payload, "ai_unavailable");
    } catch {
      setConnectionState("offline");
      return generateLocalRecommendations(payload, "offline");
    }
  };

  const handleCheckInSubmit = async (input: CheckInInput) => {
    const currentHistory = getHistory();
    const currentFavorites = getFavorites();
    const currentSelections = getMealSelections();

    const adaptiveContext = buildAdaptiveContext(
      currentHistory,
      currentFavorites,
      currentSelections,
      preferences.cooldownDays
    );

    const enrichedInput: CheckInInput = {
      ...input,
      adaptiveContext,
    };

    setLastInput(enrichedInput);
    setResult(null);
    setExtraBatches([]);
    setIsLoading(true);

    // Simpan lokasi manual terakhir sebagai kemudahan di check-in berikutnya
    if (
      input.locationText &&
      input.locationText !== preferences.defaultLocationText
    ) {
      const updatedPrefs = savePreferences({
        ...preferences,
        defaultLocationText: input.locationText,
      });
      setPreferences(updatedPrefs);
    }

    const recommendationResult = await requestRecommendations(enrichedInput);
    const resolvedLocationText =
      recommendationResult.resolvedArea?.trim() || input.locationText;

    if (resolvedLocationText && resolvedLocationText !== enrichedInput.locationText) {
      setLastInput({
        ...enrichedInput,
        locationText: resolvedLocationText,
      });
    }

    // Simpan ke riwayat localStorage
    const record: CheckInRecord = {
      id: `chk_${Date.now()}`,
      createdAt: new Date().toISOString(),
      input: {
        profileMode: input.profileMode,
        dailyFocus: input.dailyFocus,
        cyclePhase: input.cyclePhase,
        cycleDay: input.cycleDay,
        symptoms: input.symptoms,
        customSymptoms: input.customSymptoms,
        customInput: input.customInput,
        allergies: input.allergies,
        locationText: resolvedLocationText,
      },
      result: recommendationResult,
    };
    saveHistoryRecord(record);

    setResult(recommendationResult);
    setIsLoading(false);

    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleLoadMoreAlternatives = async () => {
    if (!lastInput || !result || isLoadingMore) return;
    setIsLoadingMore(true);

    const alreadyShownNames = [
      ...result.recommendations.map((r) => r.name),
      ...extraBatches.flatMap((batch) =>
        batch.recommendations.map((r) => r.name)
      ),
    ];

    const adaptiveContext = buildAdaptiveContext(
      getHistory(),
      getFavorites(),
      getMealSelections(),
      preferences.cooldownDays,
      alreadyShownNames
    );

    const nextPayload: CheckInInput = {
      ...lastInput,
      adaptiveContext,
    };

    const nextBatch = await requestRecommendations(nextPayload);
    setExtraBatches((prev) => [...prev, nextBatch]);
    setIsLoadingMore(false);
  };

  const handleResetCheckIn = () => {
    setResult(null);
    setExtraBatches([]);
    setIsLoading(false);
  };

  // Hitung jumlah menu unik yang sedang dalam masa cooldown aktif
  const activeCooldownCount = Array.from(
    new Set(
      selections
        .filter((s) => getDaysAgo(s.selectedAt) < preferences.cooldownDays)
        .map((s) => s.normalizedName)
    )
  ).length;

  return (
    <div className="space-y-4">
      <InstallPwaBanner />

      {/* Status Real-time AI Ready / Offline + Refresh & Nyalakan AI */}
      {hydrated && (
        <AiStatusBar
          connectionState={connectionState}
          aiEnabled={preferences.aiEnabled}
          statusMessage={statusMessage}
          modelName={modelName}
          isChecking={isCheckingStatus}
          onRefresh={() => void checkApiStatus(true, undefined, true)}
          onToggleAi={handleToggleAi}
        />
      )}

      {selectionToast && (
        <div
          role="status"
          className="rounded-2xl border border-[#CBE0D1] bg-[#EDF5EF] px-4 py-3 text-xs font-semibold text-[#3F634A] animate-fade-slide"
        >
          {selectionToast}
        </div>
      )}

      {!hydrated ? (
        <div className="space-y-3">
          <div className="h-24 rounded-3xl bg-white/80 border border-[#F1E6DC] animate-pulse" />
          <div className="h-64 rounded-3xl bg-white/80 border border-[#F1E6DC] animate-pulse" />
        </div>
      ) : preferences.profileMode === null ? (
        <>
          <section className="space-y-1.5 px-0.5 animate-fade-slide">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#587D64]">
              {greeting}
            </p>
            <h1 className="font-serif text-[26px] font-semibold leading-tight text-[#2D2421]">
              Selamat datang di NourishFlow
            </h1>
            <p className="text-sm leading-relaxed text-[#6E5D57]">
              Bantu pilih makanan yang enak, nyaman, dan pas buat kondisimu hari ini — tanpa bingung lagi.
            </p>
          </section>

          <ProfileModeGate
            currentMode={null}
            onSelect={handleSelectProfileMode}
          />
        </>
      ) : !result && !isLoading ? (
        <>
          <section className="space-y-1.5 px-0.5 animate-fade-slide">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#587D64]">
              {greeting}
            </p>
            <h1 className="font-serif text-[26px] font-semibold leading-tight text-[#2D2421]">
              {preferences.profileMode === "cycle"
                ? "Bagaimana perasaan tubuhmu hari ini?"
                : "Lagi bingung mau makan apa hari ini?"}
            </h1>
            <p className="text-sm leading-relaxed text-[#6E5D57]">
              {preferences.profileMode === "cycle"
                ? "Jawab singkat dalam 3 langkah untuk dapat 3 ide menu nyaman, lengkap dengan kisaran harga & info parkir mobil."
                : "Check-in cepat dalam 3 langkah untuk dapat 3 ide menu pas sesuai kondisi, selera, kisaran harga & info parkir mobil."}
            </p>
          </section>

          <QuickCheckIn
            profileMode={preferences.profileMode}
            preferences={preferences}
            activeCooldownCount={activeCooldownCount}
            onOpenAllergySheet={() => setAllergySheetOpen(true)}
            onSubmit={handleCheckInSubmit}
          />

          <MedicalDisclaimer compact />
        </>
      ) : null}

      {isLoading && <LoadingWarmState />}

      {!isLoading && result && lastInput && (
        <RecommendationResults
          input={lastInput}
          result={result}
          extraBatches={extraBatches}
          favorites={favorites}
          selections={selections}
          cooldownDays={preferences.cooldownDays}
          isLoadingMore={isLoadingMore}
          onToggleFavorite={handleToggleFavorite}
          onSelectMeal={handleSelectMeal}
          onLoadMoreAlternatives={() => void handleLoadMoreAlternatives()}
          onResetCheckIn={handleResetCheckIn}
        />
      )}

      {allergySheetOpen && (
        <AllergySheet
          open={allergySheetOpen}
          preferences={preferences}
          onClose={() => setAllergySheetOpen(false)}
          onSave={handleSavePreferences}
        />
      )}
    </div>
  );
}
