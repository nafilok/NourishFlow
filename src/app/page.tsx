"use client";

import { useEffect, useState } from "react";
import { AllergySheet } from "@/components/AllergySheet";
import { InstallPwaBanner } from "@/components/InstallPwaBanner";
import { LoadingWarmState } from "@/components/LoadingWarmState";
import { MedicalDisclaimer } from "@/components/MedicalDisclaimer";
import { QuickCheckIn } from "@/components/QuickCheckIn";
import { RecommendationResults } from "@/components/RecommendationResults";
import { generateLocalRecommendations } from "@/lib/nutritionRules";
import {
  getFavorites,
  getPreferences,
  saveHistoryRecord,
  savePreferences,
  toggleFavoriteFood,
} from "@/lib/storage";
import type {
  CheckInInput,
  CheckInRecord,
  FavoriteFood,
  FoodRecommendation,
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
  const [preferences, setPreferences] = useState<UserPreferences>({
    allergies: [],
    customAvoidances: [],
    defaultLocationText: "",
  });
  const [favorites, setFavorites] = useState<FavoriteFood[]>([]);
  const [allergySheetOpen, setAllergySheetOpen] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [lastInput, setLastInput] = useState<CheckInInput | null>(null);
  const [result, setResult] = useState<RecommendResponse | null>(null);

  useEffect(() => {
    setGreeting(getGreetingByHour());
    setPreferences(getPreferences());
    setFavorites(getFavorites());
  }, []);

  const handleSavePreferences = (next: UserPreferences) => {
    setPreferences(savePreferences(next));
  };

  const handleToggleFavorite = (food: FoodRecommendation) => {
    const { favorites: updated } = toggleFavoriteFood(
      food,
      lastInput?.locationText
    );
    setFavorites(updated);
  };

  const handleCheckInSubmit = async (input: CheckInInput) => {
    setLastInput(input);
    setResult(null);
    setIsLoading(true);

    // Simpan lokasi manual terakhir sebagai kemudahan di check-in berikutnya
    if (input.locationText && input.locationText !== preferences.defaultLocationText) {
      const updatedPrefs = savePreferences({
        ...preferences,
        defaultLocationText: input.locationText,
      });
      setPreferences(updatedPrefs);
    }

    let recommendationResult: RecommendResponse;

    const isOffline =
      typeof navigator !== "undefined" && navigator.onLine === false;

    if (isOffline) {
      // Jeda singkat agar transisi loading hangat tetap terasa halus
      await new Promise((resolve) => setTimeout(resolve, 420));
      recommendationResult = generateLocalRecommendations(input, "offline");
    } else {
      try {
        const response = await fetch("/api/recommend", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
        });

        if (response.ok) {
          const data = (await response.json()) as RecommendResponse;
          if (
            data &&
            Array.isArray(data.recommendations) &&
            data.recommendations.length === 3
          ) {
            recommendationResult = data;
          } else {
            recommendationResult = generateLocalRecommendations(
              input,
              "ai_unavailable"
            );
          }
        } else {
          recommendationResult = generateLocalRecommendations(
            input,
            "ai_unavailable"
          );
        }
      } catch {
        recommendationResult = generateLocalRecommendations(input, "offline");
      }
    }

    // Simpan ke riwayat localStorage
    const record: CheckInRecord = {
      id: `chk_${Date.now()}`,
      createdAt: new Date().toISOString(),
      input: {
        cyclePhase: input.cyclePhase,
        cycleDay: input.cycleDay,
        symptoms: input.symptoms,
        customInput: input.customInput,
        allergies: input.allergies,
        locationText: input.locationText,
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

  const handleResetCheckIn = () => {
    setResult(null);
    setIsLoading(false);
  };

  return (
    <div className="space-y-4">
      <InstallPwaBanner />

      {!result && !isLoading && (
        <>
          <section className="space-y-1.5 px-0.5 animate-fade-slide">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#587D64]">
              {greeting}
            </p>
            <h1 className="font-serif text-[26px] font-semibold leading-tight text-[#2D2421]">
              Bagaimana perasaan tubuhmu hari ini?
            </h1>
            <p className="text-sm leading-relaxed text-[#6E5D57]">
              Jawab singkat dalam 3 langkah untuk dapatkan 3 ide makanan hangat &amp; nyaman yang mudah dicari di sekitarmu.
            </p>
          </section>

          <QuickCheckIn
            preferences={preferences}
            onOpenAllergySheet={() => setAllergySheetOpen(true)}
            onSubmit={handleCheckInSubmit}
          />

          <MedicalDisclaimer compact />
        </>
      )}

      {isLoading && <LoadingWarmState />}

      {!isLoading && result && lastInput && (
        <RecommendationResults
          input={lastInput}
          result={result}
          favorites={favorites}
          onToggleFavorite={handleToggleFavorite}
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
