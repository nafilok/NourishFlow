"use client";

import { RotateCcw, Sparkles, WifiOff } from "lucide-react";
import { getPhaseLabel, getSymptomLabel } from "@/lib/constants";
import type {
  CheckInInput,
  FavoriteFood,
  FoodRecommendation,
  RecommendResponse,
} from "@/types/nourish";
import { isFoodFavorited } from "@/lib/storage";
import { FoodCard } from "./FoodCard";
import { MedicalDisclaimer } from "./MedicalDisclaimer";

interface RecommendationResultsProps {
  input: CheckInInput;
  result: RecommendResponse;
  favorites: FavoriteFood[];
  onToggleFavorite: (food: FoodRecommendation) => void;
  onResetCheckIn: () => void;
}

export function RecommendationResults({
  input,
  result,
  favorites,
  onToggleFavorite,
  onResetCheckIn,
}: RecommendationResultsProps) {
  const isOfflineMode = result.source === "fallback";

  return (
    <section aria-label="Hasil rekomendasi makanan" className="space-y-4 animate-fade-slide">
      {/* Bar Status & Check-in Ulang */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        {isOfflineMode ? (
          <span className="inline-flex min-h-[32px] items-center gap-1.5 rounded-full border border-[#D8E7DC] bg-[#EDF5EF] px-3 py-1 text-xs font-semibold text-[#466B52]">
            <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
            Mode Cepat (Offline)
          </span>
        ) : (
          <span className="inline-flex min-h-[32px] items-center gap-1.5 rounded-full border border-[#F3D2C9] bg-[#FDF0EC] px-3 py-1 text-xs font-semibold text-[#B45344]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Rekomendasi Pintar AI
          </span>
        )}

        <button
          type="button"
          onClick={onResetCheckIn}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-[#C46555] transition hover:bg-[#FDF0EC]"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Check-in Ulang
        </button>
      </div>

      {/* Ringkasan Empatik & Fokus Nutrisi */}
      <div className="rounded-3xl border border-[#F1E6DC] bg-white p-5 shadow-[0_2px_16px_rgba(45,36,33,0.03)]">
        <h2 className="font-serif text-2xl font-semibold leading-snug text-[#2D2421]">
          Pilihan Nyaman untuk Hari Ini
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#5F504A]">
          {result.empathyNote}
        </p>

        {/* Fokus Nutrisi */}
        {result.focusNutrients.length > 0 && (
          <div className="mt-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#7A6A64]">
              Fokus Nutrisi Saat Ini
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {result.focusNutrients.map((nutrient) => (
                <span
                  key={nutrient}
                  className="inline-flex items-center rounded-full border border-[#D8E7DC] bg-[#EDF5EF] px-3 py-1 text-xs font-semibold text-[#466B52]"
                >
                  {nutrient}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Ringkasan Kondisi User */}
        <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[#F4EAE1] pt-3.5 text-xs text-[#6E5D57]">
          <span className="rounded-full bg-[#FFF6EE] px-2.5 py-1 font-medium text-[#7B5A4C]">
            {getPhaseLabel(input.cyclePhase)}
            {input.cycleDay ? ` · Hari ke-${input.cycleDay}` : ""}
          </span>
          {input.symptoms.slice(0, 4).map((sym) => (
            <span
              key={sym}
              className="rounded-full bg-[#FDF0EC] px-2.5 py-1 font-medium text-[#B45344]"
            >
              {getSymptomLabel(sym)}
            </span>
          ))}
          {input.symptoms.length > 4 && (
            <span className="rounded-full bg-[#FDF0EC] px-2.5 py-1 font-medium text-[#B45344]">
              +{input.symptoms.length - 4} lainnya
            </span>
          )}
        </div>
      </div>

      {/* 3 Kartu Makanan */}
      <div className="space-y-3.5">
        {result.recommendations.map((food, idx) => (
          <FoodCard
            key={`${food.name}-${idx}`}
            food={food}
            index={idx}
            locationText={input.locationText}
            isFavorite={isFoodFavorited(food.name, favorites)}
            onToggleFavorite={onToggleFavorite}
          />
        ))}
      </div>

      <MedicalDisclaimer compact />
    </section>
  );
}
