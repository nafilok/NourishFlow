"use client";

import {
  AlertCircle,
  ExternalLink,
  Globe,
  Loader2,
  MapPin,
  PlusCircle,
  RotateCcw,
  Sparkles,
  WifiOff,
} from "lucide-react";
import {
  getDailyFocusLabel,
  getPhaseLabel,
  getSymptomLabel,
} from "@/lib/constants";
import type {
  CheckInInput,
  FavoriteFood,
  FoodRecommendation,
  MealSelectionRecord,
  RecommendResponse,
} from "@/types/nourish";
import { findLastMealSelection, isFoodFavorited } from "@/lib/storage";
import { FoodCard } from "./FoodCard";
import { MedicalDisclaimer } from "./MedicalDisclaimer";

interface RecommendationResultsProps {
  input: CheckInInput;
  result: RecommendResponse;
  extraBatches: RecommendResponse[];
  favorites: FavoriteFood[];
  selections: MealSelectionRecord[];
  cooldownDays: number;
  isLoadingMore: boolean;
  onToggleFavorite: (food: FoodRecommendation) => void;
  onSelectMeal: (food: FoodRecommendation) => void;
  onLoadMoreAlternatives: () => void;
  onResetCheckIn: () => void;
}

const MAX_EXTRA_BATCHES = 3;

export function RecommendationResults({
  input,
  result,
  extraBatches,
  favorites,
  selections,
  cooldownDays,
  isLoadingMore,
  onToggleFavorite,
  onSelectMeal,
  onLoadMoreAlternatives,
  onResetCheckIn,
}: RecommendationResultsProps) {
  const isOfflineMode = result.source === "fallback";
  const isGroundedAi = !isOfflineMode && Boolean(result.grounded);
  const effectiveLocation = result.resolvedArea || input.locationText;

  // Hitung berapa banyak dari 3 rekomendasi teratas yang pernah dipilih < cooldownDays lalu (di luar hari ini)
  const topInCooldownCount = result.recommendations.filter((food) => {
    const match = findLastMealSelection(food.name, selections);
    return match !== null && match.daysAgo > 0 && match.daysAgo < cooldownDays;
  }).length;

  const canLoadMore = extraBatches.length < MAX_EXTRA_BATCHES;

  const allSources = [
    ...(result.groundingSources ?? []),
    ...extraBatches.flatMap((b) => b.groundingSources ?? []),
  ].filter(
    (src, idx, arr) => arr.findIndex((other) => other.uri === src.uri) === idx
  );

  return (
    <section
      aria-label="Hasil rekomendasi makanan"
      className="space-y-4 animate-fade-slide"
    >
      {/* Bar Status & Check-in Ulang */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        {isOfflineMode ? (
          <span className="inline-flex min-h-[32px] items-center gap-1.5 rounded-full border border-[#D8E7DC] bg-[#EDF5EF] px-3 py-1 text-xs font-semibold text-[#466B52]">
            <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
            {result.fallbackReason === "ai_disabled"
              ? "Mode Cepat (AI Nonaktif)"
              : result.fallbackReason === "quota_exceeded"
                ? "Mode Cepat (Limit Kuota AI 429)"
                : "Mode Cepat (Offline)"}
          </span>
        ) : isGroundedAi ? (
          <span className="inline-flex min-h-[32px] items-center gap-1.5 rounded-full border border-[#CBE0D1] bg-[#EDF5EF] px-3 py-1 text-xs font-semibold text-[#3F634A]">
            <Globe className="h-3.5 w-3.5" aria-hidden="true" />
            AI + Cek Tempat &amp; Harga Live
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
          Pilihan Pas untuk Hari Ini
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
            {input.profileMode === "cycle"
              ? `${getPhaseLabel(input.cyclePhase)}${
                  input.cycleDay ? ` · Hari ke-${input.cycleDay}` : ""
                }`
              : getDailyFocusLabel(input.dailyFocus)}
          </span>
          {input.symptoms.slice(0, 4).map((sym) => (
            <span
              key={sym}
              className="rounded-full bg-[#FDF0EC] px-2.5 py-1 font-medium text-[#B45344]"
            >
              {getSymptomLabel(sym)}
            </span>
          ))}
          {input.customSymptoms.map((custom) => (
            <span
              key={`custom-${custom}`}
              className="rounded-full bg-[#EDF5EF] px-2.5 py-1 font-medium text-[#466B52]"
            >
              {custom}
            </span>
          ))}
          {input.symptoms.length > 4 && (
            <span className="rounded-full bg-[#FDF0EC] px-2.5 py-1 font-medium text-[#B45344]">
              +{input.symptoms.length - 4} lainnya
            </span>
          )}
          {effectiveLocation && (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#D8E7DC] bg-[#EDF5EF]/75 px-2.5 py-1 font-medium text-[#3F634A]">
              <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
              {effectiveLocation}
            </span>
          )}
        </div>
      </div>

      {/* Info jika ada menu teratas yang pernah dipilih dalam cooldown */}
      {topInCooldownCount > 0 && canLoadMore && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[#EED9B3] bg-[#FBF4E6] px-4 py-3 text-xs text-[#8F6024]">
          <div className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <p>
              {topInCooldownCount === 3
                ? `Ketiga rekomendasi teratas baru saja kamu pilih dalam ${cooldownDays} hari terakhir.`
                : `Ada ${topInCooldownCount} rekomendasi teratas yang baru kamu pilih dalam ${cooldownDays} hari terakhir.`}{" "}
              Mau lihat pilihan alternatif yang lebih segar?
            </p>
          </div>
          <button
            type="button"
            onClick={onLoadMoreAlternatives}
            disabled={isLoadingMore}
            className="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#9A6A2C] px-3.5 text-xs font-semibold text-white transition hover:bg-[#825822] disabled:opacity-60"
          >
            <PlusCircle className="h-3.5 w-3.5" aria-hidden="true" />
            Cari Alternatif Baru
          </button>
        </div>
      )}

      {/* 3 Kartu Makanan Teratas */}
      <div className="space-y-3.5">
        {result.recommendations.map((food, idx) => (
          <FoodCard
            key={`top-${food.name}-${idx}`}
            food={food}
            index={idx}
            badgePrefix="Rekomendasi Teratas"
            locationText={effectiveLocation}
            isFavorite={isFoodFavorited(food.name, favorites)}
            lastSelection={findLastMealSelection(food.name, selections)}
            cooldownDays={cooldownDays}
            onToggleFavorite={onToggleFavorite}
            onSelectMeal={onSelectMeal}
          />
        ))}
      </div>

      {/* Rekomendasi Tambahan (Alternatif Lain) */}
      {extraBatches.map((batch, batchIdx) => (
        <div key={`extra-batch-${batchIdx}`} className="space-y-3.5 pt-2">
          <div className="flex items-center justify-between gap-2 px-1">
            <h3 className="font-serif text-lg font-semibold text-[#2D2421]">
              Alternatif Tambahan #{batchIdx + 1}
            </h3>
            <span className="rounded-full bg-[#FFF6EE] px-2.5 py-0.5 text-[11px] font-medium text-[#7B5A4C]">
              Variasi baru
            </span>
          </div>
          {batch.recommendations.map((food, idx) => (
            <FoodCard
              key={`extra-${batchIdx}-${food.name}-${idx}`}
              food={food}
              index={idx}
              badgePrefix={`Alternatif ${batchIdx + 1}`}
              locationText={batch.resolvedArea || effectiveLocation}
              isFavorite={isFoodFavorited(food.name, favorites)}
              lastSelection={findLastMealSelection(food.name, selections)}
              cooldownDays={cooldownDays}
              onToggleFavorite={onToggleFavorite}
              onSelectMeal={onSelectMeal}
            />
          ))}
        </div>
      ))}

      {/* Tombol Minta Rekomendasi Tambahan */}
      {canLoadMore && (
        <div className="rounded-3xl border border-dashed border-[#DFCFC0] bg-[#FFFBF7] p-4 text-center">
          <p className="text-xs text-[#6E5D57]">
            Kurang sreg atau baru saja makan salah satu menu di atas?
          </p>
          <button
            type="button"
            onClick={onLoadMoreAlternatives}
            disabled={isLoadingMore}
            className="mt-2.5 inline-flex min-h-[46px] w-full sm:w-auto items-center justify-center gap-2 rounded-2xl border border-[#C46555] bg-white px-5 text-sm font-semibold text-[#C46555] transition hover:bg-[#FDF0EC] active:scale-[0.99] disabled:opacity-60"
          >
            {isLoadingMore ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Mencari 3 alternatif lain...</span>
              </>
            ) : (
              <>
                <PlusCircle className="h-4 w-4" aria-hidden="true" />
                <span>Tampilkan 3 Alternatif Lainnya</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Referensi Sumber Pencarian Google (jika AI Grounded) */}
      {allSources.length > 0 && (
        <div className="rounded-2xl border border-[#F1E6DC] bg-white/90 px-4 py-3">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#7A6A64]">
            Referensi Info Tempat &amp; Harga (Google Search)
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {allSources.slice(0, 6).map((source) => (
              <a
                key={source.uri}
                href={source.uri}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-full border border-[#E9DDD2] bg-[#FFFBF7] px-2.5 py-1 text-[11px] font-medium text-[#574943] transition hover:border-[#C46555] hover:text-[#B45344]"
              >
                <span className="max-w-[180px] truncate">{source.title}</span>
                <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      )}

      <MedicalDisclaimer compact />
    </section>
  );
}
