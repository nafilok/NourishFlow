"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Clock,
  Heart,
  Lock,
  MapPin,
  ShieldAlert,
  Sparkles,
  Trash2,
  WifiOff,
} from "lucide-react";
import { COMMON_ALLERGIES, getPhaseLabel, getSymptomLabel } from "@/lib/constants";
import { buildGoogleMapsSearchUrl } from "@/lib/maps";
import {
  clearAllNourishData,
  deleteHistoryRecord,
  getFavorites,
  getHistory,
  getPreferences,
  isFoodFavorited,
  removeFavoriteById,
  savePreferences,
  toggleFavoriteFood,
} from "@/lib/storage";
import type {
  CheckInRecord,
  FavoriteFood,
  FoodRecommendation,
  UserPreferences,
} from "@/types/nourish";
import { AllergySheet } from "./AllergySheet";
import { MedicalDisclaimer } from "./MedicalDisclaimer";

function formatDateTimeId(isoString: string): string {
  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(isoString));
  } catch {
    return isoString;
  }
}

export function HistoryView() {
  const [activeTab, setActiveTab] = useState<"riwayat" | "favorit">("riwayat");
  const [history, setHistory] = useState<CheckInRecord[]>([]);
  const [favorites, setFavorites] = useState<FavoriteFood[]>([]);
  const [preferences, setPreferences] = useState<UserPreferences>({
    allergies: [],
    customAvoidances: [],
    defaultLocationText: "",
  });
  const [hydrated, setHydrated] = useState(false);
  const [allergyOpen, setAllergyOpen] = useState(false);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [clearedToast, setClearedToast] = useState(false);

  useEffect(() => {
    setHistory(getHistory());
    setFavorites(getFavorites());
    setPreferences(getPreferences());
    setHydrated(true);
  }, []);

  const handleToggleFav = (food: FoodRecommendation, locationText?: string) => {
    const { favorites: updated } = toggleFavoriteFood(food, locationText);
    setFavorites(updated);
  };

  const handleRemoveFavorite = (id: string) => {
    setFavorites(removeFavoriteById(id));
  };

  const handleDeleteRecord = (id: string) => {
    setHistory(deleteHistoryRecord(id));
  };

  const handleSavePreferences = (next: UserPreferences) => {
    setPreferences(savePreferences(next));
  };

  const handleConfirmClearAll = () => {
    clearAllNourishData();
    setHistory([]);
    setFavorites([]);
    setPreferences({
      allergies: [],
      customAvoidances: [],
      defaultLocationText: "",
    });
    setConfirmClearOpen(false);
    setClearedToast(true);
    window.setTimeout(() => setClearedToast(false), 3500);
  };

  const allergyLabels = [
    ...preferences.allergies.map(
      (id) => COMMON_ALLERGIES.find((a) => a.id === id)?.label ?? id
    ),
    ...preferences.customAvoidances,
  ];

  return (
    <div className="space-y-5 animate-fade-slide">
      <div>
        <h1 className="font-serif text-2xl font-semibold text-[#2D2421]">
          Riwayat &amp; Favoritmu
        </h1>
        <p className="mt-1 text-sm text-[#6E5D57]">
          Semua catatan tersimpan aman hanya di browser perangkat ini — tanpa login, tanpa server eksternal.
        </p>
      </div>

      {clearedToast && (
        <div
          role="status"
          className="rounded-2xl border border-[#CBE0D1] bg-[#EDF5EF] px-4 py-3 text-xs font-semibold text-[#466B52]"
        >
          Seluruh data riwayat, favorit, dan preferensi berhasil dihapus dari perangkat ini.
        </div>
      )}

      {/* Kartu Ringkas Alergi & Pantangan */}
      <div className="flex items-center justify-between gap-3 rounded-3xl border border-[#F1E6DC] bg-white p-4 shadow-[0_2px_12px_rgba(45,36,33,0.03)]">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FDF0EC] text-[#C46555]">
            <ShieldAlert className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#2D2421]">
              Alergi &amp; Pantangan Tersimpan
            </p>
            <p className="mt-0.5 truncate text-xs text-[#6E5D57]">
              {allergyLabels.length > 0
                ? allergyLabels.join(", ")
                : "Belum ada pantangan tersimpan"}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setAllergyOpen(true)}
          className="min-h-[44px] shrink-0 rounded-2xl border border-[#E9DDD2] bg-[#FFFBF7] px-3.5 text-xs font-semibold text-[#C46555] transition hover:bg-[#FDF0EC]"
        >
          Atur
        </button>
      </div>

      {/* Segmented Control */}
      <div
        role="tablist"
        aria-label="Pilih tampilan data"
        className="grid grid-cols-2 rounded-2xl border border-[#F1E6DC] bg-white p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "riwayat"}
          onClick={() => setActiveTab("riwayat")}
          className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl text-sm font-semibold transition ${
            activeTab === "riwayat"
              ? "bg-[#FDF0EC] text-[#B45344]"
              : "text-[#6E5D57] hover:text-[#2D2421]"
          }`}
        >
          <Clock className="h-4 w-4" aria-hidden="true" />
          Riwayat ({history.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "favorit"}
          onClick={() => setActiveTab("favorit")}
          className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl text-sm font-semibold transition ${
            activeTab === "favorit"
              ? "bg-[#FDF0EC] text-[#B45344]"
              : "text-[#6E5D57] hover:text-[#2D2421]"
          }`}
        >
          <Heart className="h-4 w-4" aria-hidden="true" />
          Favorit ({favorites.length})
        </button>
      </div>

      {/* Konten Tab */}
      {!hydrated ? (
        <div className="space-y-3">
          <div className="h-28 rounded-3xl bg-white/80 border border-[#F1E6DC] animate-pulse" />
          <div className="h-28 rounded-3xl bg-white/80 border border-[#F1E6DC] animate-pulse" />
        </div>
      ) : activeTab === "riwayat" ? (
        history.length === 0 ? (
          <div className="rounded-3xl border border-[#F1E6DC] bg-white p-7 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FDF0EC] text-[#C46555]">
              <Sparkles className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mt-3 font-serif text-lg font-semibold text-[#2D2421]">
              Belum ada riwayat check-in
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#6E5D57]">
              Mulai check-in cepat di tab Rekomendasi supaya catatan makanan nyamanmu tersimpan di sini.
            </p>
            <Link
              href="/"
              className="mt-4 inline-flex min-h-[46px] items-center justify-center rounded-2xl bg-[#C46555] px-5 text-sm font-semibold text-white transition hover:bg-[#AE5243]"
            >
              Mulai Check-in
            </Link>
          </div>
        ) : (
          <div className="space-y-3.5">
            {history.map((record) => (
              <article
                key={record.id}
                className="rounded-3xl border border-[#F1E6DC] bg-white p-4 shadow-[0_2px_14px_rgba(45,36,33,0.03)]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-semibold text-[#2D2421]">
                        {formatDateTimeId(record.createdAt)}
                      </span>
                      {record.result.source === "fallback" ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#EDF5EF] px-2 py-0.5 text-[10px] font-semibold text-[#466B52]">
                          <WifiOff className="h-2.5 w-2.5" aria-hidden="true" />
                          Offline
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#FDF0EC] px-2 py-0.5 text-[10px] font-semibold text-[#B45344]">
                          <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                          AI
                        </span>
                      )}
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5 text-[11px]">
                      <span className="rounded-full bg-[#FFF6EE] px-2.5 py-0.5 font-medium text-[#7B5A4C]">
                        {getPhaseLabel(record.input.cyclePhase)}
                        {record.input.cycleDay ? ` · Hari ${record.input.cycleDay}` : ""}
                      </span>
                      {record.input.symptoms.slice(0, 3).map((sym) => (
                        <span
                          key={sym}
                          className="rounded-full bg-[#FDF0EC] px-2.5 py-0.5 font-medium text-[#B45344]"
                        >
                          {getSymptomLabel(sym)}
                        </span>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDeleteRecord(record.id)}
                    aria-label="Hapus riwayat ini"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#9B8A83] transition hover:bg-[#FDF0EC] hover:text-[#B45344]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                {record.input.customInput && (
                  <p className="mt-2.5 rounded-xl bg-[#FFFBF7] px-3 py-2 text-xs italic text-[#6E5D57]">
                    &ldquo;{record.input.customInput}&rdquo;
                  </p>
                )}

                <ul className="mt-3 space-y-2 border-t border-[#F4EAE1] pt-3">
                  {record.result.recommendations.map((food, idx) => {
                    const saved = isFoodFavorited(food.name, favorites);
                    const mapsUrl = buildGoogleMapsSearchUrl(
                      food.mapsQuery,
                      record.input.locationText
                    );
                    return (
                      <li
                        key={`${record.id}-${idx}`}
                        className="flex items-center justify-between gap-2 rounded-2xl border border-[#F4EAE1] bg-[#FFFDFB] px-3 py-2.5"
                      >
                        <div className="min-w-0">
                          <p className="font-serif text-sm font-semibold text-[#2D2421] truncate">
                            {food.name}
                          </p>
                          <p className="text-[11px] text-[#466B52] truncate">
                            {food.nutritionHighlight}
                          </p>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              handleToggleFav(food, record.input.locationText)
                            }
                            aria-label={
                              saved
                                ? `Hapus ${food.name} dari favorit`
                                : `Simpan ${food.name} ke favorit`
                            }
                            className={`flex h-10 w-10 items-center justify-center rounded-xl transition ${
                              saved
                                ? "bg-[#FDF0EC] text-[#C46555]"
                                : "text-[#8A7770] hover:bg-[#FDF0EC] hover:text-[#C46555]"
                            }`}
                          >
                            <Heart
                              className="h-4 w-4"
                              fill={saved ? "currentColor" : "none"}
                              aria-hidden="true"
                            />
                          </button>
                          <a
                            href={mapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Cari ${food.name} di Google Maps`}
                            className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EDF5EF] text-[#466B52] transition hover:bg-[#DFECE2]"
                          >
                            <MapPin className="h-4 w-4" aria-hidden="true" />
                          </a>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </article>
            ))}
          </div>
        )
      ) : favorites.length === 0 ? (
        <div className="rounded-3xl border border-[#F1E6DC] bg-white p-7 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FDF0EC] text-[#C46555]">
            <Heart className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-3 font-serif text-lg font-semibold text-[#2D2421]">
            Belum ada makanan favorit
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[#6E5D57]">
            Ketuk ikon hati pada kartu rekomendasi agar menu favoritmu mudah dibuka lagi kapan saja.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {favorites.map((fav) => {
            const mapsUrl = buildGoogleMapsSearchUrl(
              fav.mapsQuery,
              fav.locationText
            );
            return (
              <article
                key={fav.id}
                className="rounded-3xl border border-[#F1E6DC] bg-white p-4 shadow-[0_2px_14px_rgba(45,36,33,0.03)]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-serif text-lg font-semibold text-[#2D2421]">
                      {fav.name}
                    </h3>
                    <span className="mt-1 inline-block rounded-full bg-[#EDF5EF] px-2.5 py-0.5 text-[11px] font-semibold text-[#466B52]">
                      {fav.nutritionHighlight}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveFavorite(fav.id)}
                    aria-label={`Hapus ${fav.name} dari favorit`}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#9B8A83] transition hover:bg-[#FDF0EC] hover:text-[#B45344]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <p className="mt-2.5 text-xs leading-relaxed text-[#574943]">
                  {fav.reason}
                </p>
                <p className="mt-2 rounded-xl bg-[#FFFBF7] px-3 py-2 text-xs text-[#6E5D57]">
                  <strong className="text-[#2D2421]">Tips:</strong> {fav.servingTip}
                </p>

                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl bg-[#C46555] px-4 text-xs font-semibold text-white transition hover:bg-[#AE5243]"
                >
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                  {fav.locationText
                    ? `Cari di sekitar ${fav.locationText}`
                    : "Cari di Sekitarku"}
                </a>
              </article>
            );
          })}
        </div>
      )}

      {/* Panel Privasi & Hapus Semua Data */}
      <section className="rounded-3xl border border-[#F1E6DC] bg-white p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EDF5EF] text-[#587D64]">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-[#2D2421]">
              Privasi &amp; Data Lokal
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#6E5D57]">
              NourishFlow tidak mewajibkan akun dan tidak menyimpan riwayatmu di database.
              Kamu punya kendali penuh untuk menghapus seluruh data kapan saja.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setConfirmClearOpen(true)}
          className="mt-4 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl border border-[#F0C6BE] bg-[#FFF5F3] px-4 text-sm font-semibold text-[#B44637] transition hover:bg-[#FDE8E4] active:scale-[0.99]"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          Hapus Semua Data
        </button>
      </section>

      <MedicalDisclaimer compact />

      {allergyOpen && (
        <AllergySheet
          open={allergyOpen}
          preferences={preferences}
          onClose={() => setAllergyOpen(false)}
          onSave={handleSavePreferences}
        />
      )}

      {/* Modal Konfirmasi Hapus Semua Data */}
      {confirmClearOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#2D2421]/45 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-clear-title"
        >
          <div className="w-full max-w-sm rounded-3xl border border-[#F1E6DC] bg-[#FFFBF7] p-5 shadow-xl animate-fade-slide">
            <h2
              id="confirm-clear-title"
              className="font-serif text-lg font-semibold text-[#2D2421]"
            >
              Hapus semua data lokal?
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#6E5D57]">
              Seluruh riwayat check-in, makanan favorit, dan preferensi alergi/pantangan di browser ini akan dihapus permanen.
            </p>
            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmClearOpen(false)}
                className="min-h-[46px] flex-1 rounded-2xl border border-[#E9DDD2] bg-white px-4 text-sm font-semibold text-[#6E5D57] hover:bg-[#FFF5EE]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmClearAll}
                className="min-h-[46px] flex-1 rounded-2xl bg-[#B84536] px-4 text-sm font-semibold text-white hover:bg-[#9D392C]"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
