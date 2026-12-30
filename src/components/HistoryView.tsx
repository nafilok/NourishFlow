"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Banknote,
  CalendarHeart,
  Car,
  CheckCircle2,
  Clock,
  Compass,
  Heart,
  Lock,
  MapPin,
  ShieldAlert,
  Sparkles,
  Store,
  Timer,
  Trash2,
  WifiOff,
} from "lucide-react";
import {
  CAR_PARKING_META,
  COMMON_ALLERGIES,
  COOLDOWN_OPTIONS,
  formatDaysAgoLabel,
  getDailyFocusLabel,
  getPhaseLabel,
  getSymptomLabel,
} from "@/lib/constants";
import { buildGoogleMapsSearchUrl } from "@/lib/maps";
import {
  PREFS_UPDATED_EVENT,
  clearAllNourishData,
  deleteHistoryRecord,
  getDaysAgo,
  getFavorites,
  getHistory,
  getMealSelections,
  getPreferences,
  isFoodFavorited,
  recordMealSelection,
  removeFavoriteById,
  removeMealSelection,
  savePreferences,
  toggleFavoriteFood,
} from "@/lib/storage";
import type {
  CheckInRecord,
  CooldownDays,
  FavoriteFood,
  FoodRecommendation,
  MealSelectionRecord,
  ProfileMode,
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
  const [activeTab, setActiveTab] = useState<"riwayat" | "dipilih" | "favorit">(
    "riwayat"
  );
  const [history, setHistory] = useState<CheckInRecord[]>([]);
  const [selections, setSelections] = useState<MealSelectionRecord[]>([]);
  const [favorites, setFavorites] = useState<FavoriteFood[]>([]);
  const [preferences, setPreferences] = useState<UserPreferences>({
    profileMode: null,
    cooldownDays: 14,
    aiEnabled: true,
    allergies: [],
    customAvoidances: [],
    defaultLocationText: "",
  });
  const [hydrated, setHydrated] = useState(false);
  const [allergyOpen, setAllergyOpen] = useState(false);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => setToastMessage(null), 3500);
  };

  useEffect(() => {
    const loadAll = () => {
      setHistory(getHistory());
      setSelections(getMealSelections());
      setFavorites(getFavorites());
      setPreferences(getPreferences());
      setHydrated(true);
    };
    loadAll();
    window.addEventListener(PREFS_UPDATED_EVENT, loadAll);
    return () => {
      window.removeEventListener(PREFS_UPDATED_EVENT, loadAll);
    };
  }, []);

  const handleToggleFav = (food: FoodRecommendation, locationText?: string) => {
    const { favorites: updated } = toggleFavoriteFood(food, locationText);
    setFavorites(updated);
  };

  const handleSelectMeal = (food: FoodRecommendation, locationText?: string) => {
    const { selections: updated } = recordMealSelection(food, locationText);
    setSelections(updated);
    showToast(`"${food.name}" dicatat dipilih hari ini.`);
  };

  const handleRemoveFavorite = (id: string) => {
    setFavorites(removeFavoriteById(id));
  };

  const handleRemoveSelection = (id: string) => {
    setSelections(removeMealSelection(id));
  };

  const handleDeleteRecord = (id: string) => {
    setHistory(deleteHistoryRecord(id));
  };

  const handleSavePreferences = (next: UserPreferences) => {
    setPreferences(savePreferences(next));
  };

  const handleChangeProfileMode = (mode: ProfileMode) => {
    const next = savePreferences({ ...preferences, profileMode: mode });
    setPreferences(next);
    showToast(
      mode === "general"
        ? "Beralih ke Mode Umum (Semua Gender)."
        : "Beralih ke Mode Siklus Menstruasi."
    );
  };

  const handleChangeCooldown = (days: CooldownDays) => {
    const next = savePreferences({ ...preferences, cooldownDays: days });
    setPreferences(next);
    showToast(`Jeda anti-bosan diatur ke ${days} hari.`);
  };

  const handleConfirmClearAll = () => {
    clearAllNourishData();
    setHistory([]);
    setSelections([]);
    setFavorites([]);
    setPreferences({
      profileMode: null,
      cooldownDays: 14,
      aiEnabled: true,
      allergies: [],
      customAvoidances: [],
      defaultLocationText: "",
    });
    setConfirmClearOpen(false);
    showToast(
      "Seluruh data riwayat, pilihan makanan, favorit, dan preferensi berhasil dihapus."
    );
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
          Riwayat, Pilihan &amp; Pengaturan
        </h1>
        <p className="mt-1 text-sm text-[#6E5D57]">
          Semua data disimpan lokal di browser perangkatmu — dipakai oleh sistem adaptif agar rekomendasi tetap segar dan nggak membosankan.
        </p>
      </div>

      {toastMessage && (
        <div
          role="status"
          className="rounded-2xl border border-[#CBE0D1] bg-[#EDF5EF] px-4 py-3 text-xs font-semibold text-[#3F634A]"
        >
          {toastMessage}
        </div>
      )}

      {/* Pengaturan Mode Profil & Jeda Anti-Bosan */}
      <section className="space-y-3 rounded-3xl border border-[#F1E6DC] bg-white p-4 shadow-[0_2px_12px_rgba(45,36,33,0.03)]">
        {/* Mode Profil */}
        <div>
          <p className="text-xs font-semibold text-[#2D2421]">Mode Profil</p>
          <p className="mt-0.5 text-[11px] text-[#6E5D57]">
            Pilih Mode Umum untuk tampilan universal tanpa siklus, atau Mode Siklus bila ingin melacak fase menstruasi.
          </p>
          <div className="mt-2.5 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleChangeProfileMode("general")}
              aria-pressed={preferences.profileMode === "general"}
              className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl border px-3 text-xs font-semibold transition ${
                preferences.profileMode === "general"
                  ? "border-[#587D64] bg-[#EDF5EF] text-[#3F634A]"
                  : "border-[#EFE4DA] bg-[#FFFDFB] text-[#6E5D57] hover:border-[#D7C3B3]"
              }`}
            >
              <Compass className="h-4 w-4" aria-hidden="true" />
              Mode Umum
            </button>
            <button
              type="button"
              onClick={() => handleChangeProfileMode("cycle")}
              aria-pressed={preferences.profileMode === "cycle"}
              className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl border px-3 text-xs font-semibold transition ${
                preferences.profileMode === "cycle"
                  ? "border-[#C46555] bg-[#FDF0EC] text-[#B45344]"
                  : "border-[#EFE4DA] bg-[#FFFDFB] text-[#6E5D57] hover:border-[#D7C3B3]"
              }`}
            >
              <CalendarHeart className="h-4 w-4" aria-hidden="true" />
              Mode Siklus
            </button>
          </div>
        </div>

        {/* Durasi Jeda Anti-Bosan (Cooldown) */}
        <div className="border-t border-[#F4EAE1] pt-3">
          <div className="flex items-center gap-1.5">
            <Timer className="h-4 w-4 text-[#C46555]" aria-hidden="true" />
            <p className="text-xs font-semibold text-[#2D2421]">
              Jeda Anti-Bosan Setelah Memilih Menu
            </p>
          </div>
          <p className="mt-0.5 text-[11px] text-[#6E5D57]">
            Menu yang baru kamu pilih akan ditandai dan dihindari sementara dari rekomendasi teratas selama durasi ini.
          </p>
          <div className="mt-2.5 grid grid-cols-3 gap-2">
            {COOLDOWN_OPTIONS.map((opt) => {
              const active = preferences.cooldownDays === opt.days;
              return (
                <button
                  key={opt.days}
                  type="button"
                  onClick={() => handleChangeCooldown(opt.days)}
                  aria-pressed={active}
                  className={`flex min-h-[48px] flex-col items-center justify-center rounded-2xl border px-2 py-1.5 transition ${
                    active
                      ? "border-[#C46555] bg-[#FDF0EC] text-[#B45344]"
                      : "border-[#EFE4DA] bg-[#FFFDFB] text-[#574943] hover:border-[#D7C3B3]"
                  }`}
                >
                  <span className="text-xs font-semibold">{opt.label}</span>
                  <span className="text-[10px] opacity-80">{opt.desc}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Ringkas Alergi & Pantangan */}
        <div className="flex items-center justify-between gap-3 border-t border-[#F4EAE1] pt-3">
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
            className="min-h-[40px] shrink-0 rounded-2xl border border-[#E9DDD2] bg-[#FFFBF7] px-3.5 text-xs font-semibold text-[#C46555] transition hover:bg-[#FDF0EC]"
          >
            Atur
          </button>
        </div>
      </section>

      {/* Segmented Control 3 Tab */}
      <div
        role="tablist"
        aria-label="Pilih tampilan data"
        className="grid grid-cols-3 rounded-2xl border border-[#F1E6DC] bg-white p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "riwayat"}
          onClick={() => setActiveTab("riwayat")}
          className={`flex min-h-[44px] items-center justify-center gap-1 rounded-xl px-2 text-xs sm:text-sm font-semibold transition ${
            activeTab === "riwayat"
              ? "bg-[#FDF0EC] text-[#B45344]"
              : "text-[#6E5D57] hover:text-[#2D2421]"
          }`}
        >
          <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Riwayat ({history.length})</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "dipilih"}
          onClick={() => setActiveTab("dipilih")}
          className={`flex min-h-[44px] items-center justify-center gap-1 rounded-xl px-2 text-xs sm:text-sm font-semibold transition ${
            activeTab === "dipilih"
              ? "bg-[#EDF5EF] text-[#3F634A]"
              : "text-[#6E5D57] hover:text-[#2D2421]"
          }`}
        >
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Dipilih ({selections.length})</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "favorit"}
          onClick={() => setActiveTab("favorit")}
          className={`flex min-h-[44px] items-center justify-center gap-1 rounded-xl px-2 text-xs sm:text-sm font-semibold transition ${
            activeTab === "favorit"
              ? "bg-[#FDF0EC] text-[#B45344]"
              : "text-[#6E5D57] hover:text-[#2D2421]"
          }`}
        >
          <Heart className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Favorit ({favorites.length})</span>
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
              Mulai check-in cepat di tab Rekomendasi agar catatan makananmu tersimpan dan mesin adaptif mulai belajar seleramu.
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
            {history.map((record) => {
              const isCycleRecord =
                record.input.profileMode === "cycle" ||
                (!record.input.profileMode &&
                  record.input.cyclePhase !== "lewati");
              const customSyms = Array.isArray(record.input.customSymptoms)
                ? record.input.customSymptoms
                : [];
              return (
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
                          {isCycleRecord
                            ? `${getPhaseLabel(record.input.cyclePhase)}${
                                record.input.cycleDay
                                  ? ` · Hari ${record.input.cycleDay}`
                                  : ""
                              }`
                            : getDailyFocusLabel(record.input.dailyFocus)}
                        </span>
                        {record.input.symptoms.slice(0, 3).map((sym) => (
                          <span
                            key={sym}
                            className="rounded-full bg-[#FDF0EC] px-2.5 py-0.5 font-medium text-[#B45344]"
                          >
                            {getSymptomLabel(sym)}
                          </span>
                        ))}
                        {customSyms.slice(0, 3).map((cs) => (
                          <span
                            key={cs}
                            className="rounded-full bg-[#EDF5EF] px-2.5 py-0.5 font-medium text-[#466B52]"
                          >
                            {cs}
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
                        record.input.locationText,
                        food.placeName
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
                              {food.placeName
                                ? `${food.placeName} · ${food.priceRange || food.nutritionHighlight}`
                                : food.priceRange || food.nutritionHighlight}
                            </p>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                handleSelectMeal(food, record.input.locationText)
                              }
                              title="Catat pernah pilih menu ini hari ini"
                              aria-label={`Pilih ${food.name} hari ini`}
                              className="flex h-9 w-9 items-center justify-center rounded-xl text-[#466B52] transition hover:bg-[#EDF5EF]"
                            >
                              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                            </button>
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
                              className={`flex h-9 w-9 items-center justify-center rounded-xl transition ${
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
                              className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EDF5EF] text-[#466B52] transition hover:bg-[#DFECE2]"
                            >
                              <MapPin className="h-4 w-4" aria-hidden="true" />
                            </a>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </article>
              );
            })}
          </div>
        )
      ) : activeTab === "dipilih" ? (
        selections.length === 0 ? (
          <div className="rounded-3xl border border-[#F1E6DC] bg-white p-7 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EDF5EF] text-[#466B52]">
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mt-3 font-serif text-lg font-semibold text-[#2D2421]">
              Belum ada menu yang ditandai dipilih
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#6E5D57]">
              Ketuk tombol <strong>&ldquo;Pilih Menu Ini&rdquo;</strong> pada kartu rekomendasi setelah menentukan pilihan makanmu, supaya aplikasi bisa menandai jeda {preferences.cooldownDays} hari agar nggak bosan.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {selections.map((sel) => {
              const daysAgo = getDaysAgo(sel.selectedAt);
              const inCooldown = daysAgo < preferences.cooldownDays;
              const remainingDays = Math.max(0, preferences.cooldownDays - daysAgo);
              const mapsUrl = buildGoogleMapsSearchUrl(
                sel.mapsQuery,
                sel.locationText,
                sel.placeName
              );
              const parkingMeta = sel.carParkingStatus
                ? CAR_PARKING_META[sel.carParkingStatus]
                : null;

              return (
                <article
                  key={sel.id}
                  className="rounded-3xl border border-[#F1E6DC] bg-white p-4 shadow-[0_2px_14px_rgba(45,36,33,0.03)]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="font-serif text-lg font-semibold text-[#2D2421]">
                        {sel.foodName}
                      </h3>
                      {sel.placeName && (
                        <p className="mt-0.5 inline-flex items-center gap-1 text-xs font-medium text-[#466B52]">
                          <Store className="h-3.5 w-3.5" aria-hidden="true" />
                          {sel.placeName}
                        </p>
                      )}
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        <span className="rounded-full bg-[#FFF6EE] px-2.5 py-0.5 text-[11px] font-medium text-[#7B5A4C]">
                          Dipilih {formatDaysAgoLabel(daysAgo)} ·{" "}
                          {formatDateTimeId(sel.selectedAt)}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            inCooldown
                              ? "bg-[#FBF4E6] text-[#8F6024]"
                              : "bg-[#EDF5EF] text-[#3F634A]"
                          }`}
                        >
                          {inCooldown
                            ? `Dijeda ${remainingDays} hari lagi`
                            : "Siap direkomendasikan lagi"}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemoveSelection(sel.id)}
                      aria-label={`Hapus catatan pilihan ${sel.foodName}`}
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#9B8A83] transition hover:bg-[#FDF0EC] hover:text-[#B45344]"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  {(sel.priceRange || parkingMeta) && (
                    <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px] text-[#574943]">
                      {sel.priceRange && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-[#F1E6DC] bg-[#FFFBF7] px-2.5 py-0.5">
                          <Banknote className="h-3 w-3 text-[#587D64]" aria-hidden="true" />
                          {sel.priceRange}
                        </span>
                      )}
                      {parkingMeta && (
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-semibold ${parkingMeta.badgeClass}`}
                        >
                          <Car className="h-3 w-3" aria-hidden="true" />
                          {parkingMeta.shortLabel}
                        </span>
                      )}
                    </div>
                  )}

                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 flex min-h-[42px] w-full items-center justify-center gap-2 rounded-2xl border border-[#E9DDD2] bg-[#FFFBF7] px-4 text-xs font-semibold text-[#C46555] transition hover:bg-[#FDF0EC]"
                  >
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                    Buka di Google Maps
                  </a>
                </article>
              );
            })}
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
            Ketuk ikon hati pada kartu rekomendasi agar menu favoritmu ikut jadi referensi adaptif &amp; mudah dibuka lagi kapan saja.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {favorites.map((fav) => {
            const mapsUrl = buildGoogleMapsSearchUrl(
              fav.mapsQuery,
              fav.locationText,
              fav.placeName
            );
            const parkingMeta = fav.carParkingStatus
              ? CAR_PARKING_META[fav.carParkingStatus]
              : null;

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
                    {fav.placeName && (
                      <p className="mt-0.5 inline-flex items-center gap-1 text-xs font-medium text-[#466B52]">
                        <Store className="h-3.5 w-3.5" aria-hidden="true" />
                        {fav.placeName}
                      </p>
                    )}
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

                {(fav.priceRange || parkingMeta) && (
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-[#574943]">
                    {fav.priceRange && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#F1E6DC] bg-[#FFFBF7] px-2.5 py-0.5">
                        <Banknote className="h-3 w-3 text-[#587D64]" aria-hidden="true" />
                        {fav.priceRange}
                      </span>
                    )}
                    {parkingMeta && (
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-semibold ${parkingMeta.badgeClass}`}
                      >
                        <Car className="h-3 w-3" aria-hidden="true" />
                        {parkingMeta.shortLabel}
                      </span>
                    )}
                  </div>
                )}

                <p className="mt-2.5 text-xs leading-relaxed text-[#574943]">
                  {fav.reason}
                </p>
                <p className="mt-2 rounded-xl bg-[#FFFBF7] px-3 py-2 text-xs text-[#6E5D57]">
                  <strong className="text-[#2D2421]">Tips:</strong> {fav.servingTip}
                </p>

                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      handleSelectMeal(
                        {
                          name: fav.name,
                          reason: fav.reason,
                          nutritionHighlight: fav.nutritionHighlight,
                          servingTip: fav.servingTip,
                          mapsQuery: fav.mapsQuery,
                          placeName: fav.placeName,
                          priceRange:
                            fav.priceRange || "Kisaran Rp25.000 – Rp55.000 / porsi",
                          carParkingStatus: fav.carParkingStatus || "perlu_cek",
                          carParkingNote:
                            fav.carParkingNote || "Cek kondisi parkir di lokasi.",
                        },
                        fav.locationText
                      )
                    }
                    className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-2xl border border-[#E4D1C2] bg-[#FFFBF7] px-3 text-xs font-semibold text-[#2D2421] transition hover:border-[#C46555] hover:bg-[#FDF0EC] hover:text-[#B45344]"
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    Pilih Hari Ini
                  </button>
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-2xl bg-[#C46555] px-3 text-xs font-semibold text-white transition hover:bg-[#AE5243]"
                  >
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                    {fav.locationText
                      ? `Cari di ${fav.locationText}`
                      : "Cari di Maps"}
                  </a>
                </div>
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
              Seluruh riwayat check-in, log menu yang dipilih, makanan favorit, mode profil, dan preferensi alergi di browser ini akan dihapus permanen.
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
