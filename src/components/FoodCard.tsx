"use client";

import {
  Banknote,
  Car,
  CheckCircle2,
  Clock,
  Heart,
  Leaf,
  MapPin,
  Store,
  Utensils,
} from "lucide-react";
import { CAR_PARKING_META, formatDaysAgoLabel } from "@/lib/constants";
import { buildGoogleMapsSearchUrl } from "@/lib/maps";
import type { FoodRecommendation, MealSelectionRecord } from "@/types/nourish";

interface FoodCardProps {
  food: FoodRecommendation;
  index?: number;
  badgePrefix?: string;
  locationText?: string;
  isFavorite: boolean;
  lastSelection?: { record: MealSelectionRecord; daysAgo: number } | null;
  cooldownDays: number;
  onToggleFavorite: (food: FoodRecommendation) => void;
  onSelectMeal: (food: FoodRecommendation) => void;
}

function formatShortDateId(isoString: string): string {
  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(isoString));
  } catch {
    return "";
  }
}

export function FoodCard({
  food,
  index,
  badgePrefix = "Pilihan",
  locationText,
  isFavorite,
  lastSelection,
  cooldownDays,
  onToggleFavorite,
  onSelectMeal,
}: FoodCardProps) {
  const mapsUrl = buildGoogleMapsSearchUrl(
    food.mapsQuery,
    locationText,
    food.placeName
  );
  const parkingMeta =
    CAR_PARKING_META[food.carParkingStatus] ?? CAR_PARKING_META.perlu_cek;

  const isSelectedToday = lastSelection !== null && lastSelection !== undefined && lastSelection.daysAgo === 0;
  const isInCooldown =
    lastSelection !== null &&
    lastSelection !== undefined &&
    lastSelection.daysAgo < cooldownDays;

  return (
    <article
      className="rounded-3xl border border-[#F1E6DC] bg-white p-5 shadow-[0_4px_20px_rgba(45,36,33,0.04)] transition hover:border-[#E4D1C2] animate-fade-slide"
      style={index !== undefined ? { animationDelay: `${index * 70}ms` } : undefined}
    >
      {/* Header Judul & Favorit */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          {index !== undefined && (
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#B45344]">
              {badgePrefix} #{index + 1}
            </span>
          )}
          <h3 className="mt-0.5 font-serif text-xl font-semibold leading-snug text-[#2D2421]">
            {food.name}
          </h3>
          {food.placeName && (
            <div className="mt-1.5 space-y-0.5">
              <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-[#466B52]">
                <Store className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{food.placeName}</span>
                {food.placeVerified && (
                  <span className="rounded-full border border-[#CBE0D1] bg-[#EDF5EF] px-2 py-0.5 text-[10px] font-semibold text-[#3F634A]">
                    {food.distanceKm !== undefined
                      ? `~${food.distanceKm} km dari kamu`
                      : "Ada di sekitarmu"}
                  </span>
                )}
              </div>
              {food.placeAddress && (
                <p className="text-[11px] text-[#7A6A64]">{food.placeAddress}</p>
              )}
            </div>
          )}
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

      {/* Keterangan Riwayat Pernah Dipilih Sebelumnya */}
      {lastSelection && (
        <div
          className={`mt-3 flex items-start gap-2 rounded-2xl border px-3 py-2 text-xs leading-snug ${
            isInCooldown
              ? "border-[#EED9B3] bg-[#FBF4E6] text-[#8F6024]"
              : "border-[#D8E7DC] bg-[#EDF5EF]/75 text-[#3F634A]"
          }`}
        >
          <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <p>
            {isSelectedToday ? (
              <>
                <strong>Baru kamu pilih hari ini</strong> (
                {formatShortDateId(lastSelection.record.selectedAt)}). Menu ini akan
                dijeda dari rekomendasi utama selama {cooldownDays} hari agar nggak bosan.
              </>
            ) : isInCooldown ? (
              <>
                Pernah kamu pilih{" "}
                <strong>{formatDaysAgoLabel(lastSelection.daysAgo)}</strong> (
                {formatShortDateId(lastSelection.record.selectedAt)}) · masih dalam jeda{" "}
                {cooldownDays} hari.
              </>
            ) : (
              <>
                Terakhir kamu pilih{" "}
                <strong>{formatDaysAgoLabel(lastSelection.daysAgo)}</strong> (
                {formatShortDateId(lastSelection.record.selectedAt)}) · sudah lewat jeda{" "}
                {cooldownDays} hari, aman dicoba lagi!
              </>
            )}
          </p>
        </div>
      )}

      {/* Highlight Nutrisi */}
      <div className="mt-3 inline-flex max-w-full items-center gap-1.5 rounded-full border border-[#D8E7DC] bg-[#EDF5EF] px-3 py-1 text-xs font-semibold text-[#466B52]">
        <Leaf className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span className="truncate">{food.nutritionHighlight}</span>
      </div>

      {/* Alasan Empatik */}
      <p className="mt-3 text-sm leading-relaxed text-[#574943]">{food.reason}</p>

      {/* Info Range Harga & Kondisi Parkir Mobil */}
      <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div className="rounded-2xl border border-[#F4EAE1] bg-[#FFFBF7] p-3">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#7A6A64]">
            <Banknote className="h-3.5 w-3.5 text-[#587D64]" aria-hidden="true" />
            <span>Range Harga</span>
          </div>
          <p className="mt-1 text-xs font-semibold text-[#2D2421]">
            {food.priceRange || "Kisaran Rp25.000 – Rp55.000 / porsi"}
          </p>
        </div>

        <div className="rounded-2xl border border-[#F4EAE1] bg-[#FFFBF7] p-3">
          <div className="flex items-center justify-between gap-1.5">
            <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#7A6A64]">
              <Car className="h-3.5 w-3.5 text-[#C46555]" aria-hidden="true" />
              <span>Parkir Mobil</span>
            </span>
            <span
              className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${parkingMeta.badgeClass}`}
            >
              {parkingMeta.shortLabel}
            </span>
          </div>
          <p className="mt-1 text-[11px] leading-snug text-[#574943]">
            {food.carParkingNote}
          </p>
        </div>
      </div>

      {/* Saran Penyajian */}
      <div className="mt-3 flex items-start gap-2.5 rounded-2xl border border-[#F4EAE1] bg-[#FFFBF7] px-3.5 py-3 text-xs leading-relaxed text-[#6E5D57]">
        <Utensils
          className="mt-0.5 h-4 w-4 shrink-0 text-[#C46555]"
          aria-hidden="true"
        />
        <p>
          <span className="font-semibold text-[#2D2421]">Saran penyajian:</span>{" "}
          {food.servingTip}
        </p>
      </div>

      {/* Aksi: Pilih Menu Ini + Google Maps Deep Link */}
      <div className="mt-4 flex flex-col sm:flex-row gap-2">
        <button
          type="button"
          onClick={() => onSelectMeal(food)}
          className={`flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-2xl border px-4 py-2.5 text-sm font-semibold transition active:scale-[0.99] ${
            isSelectedToday
              ? "border-[#587D64] bg-[#EDF5EF] text-[#3F634A]"
              : "border-[#E4D1C2] bg-[#FFFBF7] text-[#2D2421] hover:border-[#C46555] hover:bg-[#FDF0EC] hover:text-[#B45344]"
          }`}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{isSelectedToday ? "Dipilih Hari Ini" : "Pilih Menu Ini"}</span>
        </button>

        <a
          href={mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-2xl bg-[#C46555] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_2px_10px_rgba(196,101,85,0.22)] transition hover:bg-[#AE5243] active:scale-[0.99]"
        >
          <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="truncate">
            {food.placeName
              ? "Buka di Google Maps"
              : locationText?.trim()
                ? `Cari di ${locationText.trim()}`
                : "Cari di Sekitarku"}
          </span>
        </a>
      </div>
    </article>
  );
}
