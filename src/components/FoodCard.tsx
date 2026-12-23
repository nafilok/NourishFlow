"use client";

import { Heart, Leaf, MapPin, Utensils } from "lucide-react";
import { buildGoogleMapsSearchUrl } from "@/lib/maps";
import type { FoodRecommendation } from "@/types/nourish";

interface FoodCardProps {
  food: FoodRecommendation;
  index?: number;
  locationText?: string;
  isFavorite: boolean;
  onToggleFavorite: (food: FoodRecommendation) => void;
}

export function FoodCard({
  food,
  index,
  locationText,
  isFavorite,
  onToggleFavorite,
}: FoodCardProps) {
  const mapsUrl = buildGoogleMapsSearchUrl(food.mapsQuery, locationText);

  return (
    <article
      className="rounded-3xl border border-[#F1E6DC] bg-white p-5 shadow-[0_4px_20px_rgba(45,36,33,0.04)] transition hover:border-[#E4D1C2] animate-fade-slide"
      style={index !== undefined ? { animationDelay: `${index * 70}ms` } : undefined}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          {index !== undefined && (
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#B45344]">
              Pilihan #{index + 1}
            </span>
          )}
          <h3 className="mt-0.5 font-serif text-xl font-semibold leading-snug text-[#2D2421]">
            {food.name}
          </h3>
        </div>

        <button
          type="button"
          onClick={() => onToggleFavorite(food)}
          aria-pressed={isFavorite}
          aria-label={
            isFavorite
              ? `Hapus ${food.name} dari favorit`
              : `Simpan ${food.name} ke favorit`
          }
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition active:scale-95 ${
            isFavorite
              ? "border-[#F1C4BA] bg-[#FDF0EC] text-[#C46555]"
              : "border-[#F1E6DC] bg-[#FFFBF7] text-[#8A7770] hover:border-[#E4D1C2] hover:text-[#C46555]"
          }`}
        >
          <Heart
            className="h-5 w-5"
            fill={isFavorite ? "currentColor" : "none"}
            aria-hidden="true"
          />
        </button>
      </div>

      {/* Highlight Nutrisi */}
      <div className="mt-2.5 inline-flex max-w-full items-center gap-1.5 rounded-full border border-[#D8E7DC] bg-[#EDF5EF] px-3 py-1 text-xs font-semibold text-[#466B52]">
        <Leaf className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span className="truncate">{food.nutritionHighlight}</span>
      </div>

      {/* Alasan Empatik */}
      <p className="mt-3 text-sm leading-relaxed text-[#574943]">
        {food.reason}
      </p>

      {/* Saran Penyajian */}
      <div className="mt-3.5 flex items-start gap-2.5 rounded-2xl border border-[#F4EAE1] bg-[#FFFBF7] px-3.5 py-3 text-xs leading-relaxed text-[#6E5D57]">
        <Utensils
          className="mt-0.5 h-4 w-4 shrink-0 text-[#C46555]"
          aria-hidden="true"
        />
        <p>
          <span className="font-semibold text-[#2D2421]">Saran penyajian:</span>{" "}
          {food.servingTip}
        </p>
      </div>

      {/* Aksi Google Maps Deep Link */}
      <div className="mt-4">
        <a
          href={mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl bg-[#C46555] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_2px_10px_rgba(196,101,85,0.22)] transition hover:bg-[#AE5243] active:scale-[0.99]"
        >
          <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            {locationText?.trim()
              ? `Cari di sekitar ${locationText.trim()}`
              : "Cari di Sekitarku"}
          </span>
        </a>
      </div>
    </article>
  );
}
