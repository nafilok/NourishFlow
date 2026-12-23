"use client";

import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  LocateFixed,
  MapPin,
  ShieldAlert,
  Sparkles,
  X,
} from "lucide-react";
import {
  COMMON_ALLERGIES,
  CYCLE_PHASES,
  SYMPTOM_OPTIONS,
  estimatePhaseFromDay,
  getPhaseLabel,
} from "@/lib/constants";
import type {
  CheckInInput,
  Coordinates,
  CyclePhase,
  SymptomId,
  UserPreferences,
} from "@/types/nourish";

interface QuickCheckInProps {
  preferences: UserPreferences;
  onOpenAllergySheet: () => void;
  onSubmit: (input: CheckInInput) => void;
}

const TOTAL_STEPS = 3;

export function QuickCheckIn({
  preferences,
  onOpenAllergySheet,
  onSubmit,
}: QuickCheckInProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [cyclePhase, setCyclePhase] = useState<CyclePhase>("menstruasi");
  const [cycleDayText, setCycleDayText] = useState<string>("");
  const [symptoms, setSymptoms] = useState<SymptomId[]>([]);
  const [customInput, setCustomInput] = useState<string>("");
  const [locationText, setLocationText] = useState<string>(
    preferences.defaultLocationText || ""
  );
  const [coordinates, setCoordinates] = useState<Coordinates | null>(null);
  const [geoStatus, setGeoStatus] = useState<
    "idle" | "loading" | "ready" | "denied" | "unsupported"
  >("idle");

  const parsedDay =
    cycleDayText.trim() !== "" &&
    Number.isInteger(Number(cycleDayText)) &&
    Number(cycleDayText) >= 1 &&
    Number(cycleDayText) <= 45
      ? Number(cycleDayText)
      : null;

  const estimatedPhase = parsedDay ? estimatePhaseFromDay(parsedDay) : null;

  const combinedAllergies = [
    ...preferences.allergies.map(
      (id) => COMMON_ALLERGIES.find((a) => a.id === id)?.label ?? id
    ),
    ...preferences.customAvoidances,
  ];

  const toggleSymptom = (id: SymptomId) => {
    setSymptoms((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleRequestGeolocation = () => {
    if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
      setGeoStatus("unsupported");
      return;
    }

    setGeoStatus("loading");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoordinates({
          lat: Number(pos.coords.latitude.toFixed(5)),
          lng: Number(pos.coords.longitude.toFixed(5)),
        });
        setGeoStatus("ready");
      },
      () => {
        setGeoStatus("denied");
      },
      {
        enableHighAccuracy: false,
        timeout: 8000,
        maximumAge: 300000,
      }
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const rawAllergies = [...preferences.allergies, ...preferences.customAvoidances];
    onSubmit({
      cyclePhase,
      cycleDay: parsedDay,
      symptoms,
      customInput: customInput.trim(),
      allergies: rawAllergies,
      locationText: locationText.trim(),
      coordinates,
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-[#F1E6DC] bg-white p-5 shadow-[0_6px_26px_rgba(45,36,33,0.04)]"
    >
      {/* Indikator Langkah */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-[#6E5D57]">
          Langkah {step} dari {TOTAL_STEPS}
        </span>
        <button
          type="button"
          onClick={onOpenAllergySheet}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[#F1E6DC] bg-[#FFFBF7] px-3 text-xs font-semibold text-[#6E5D57] transition hover:border-[#E2C9B9] hover:text-[#B45344]"
        >
          <ShieldAlert className="h-3.5 w-3.5 text-[#C46555]" aria-hidden="true" />
          Alergi
          {combinedAllergies.length > 0 && (
            <span className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#C46555] px-1 text-[10px] text-white">
              {combinedAllergies.length}
            </span>
          )}
        </button>
      </div>

      {/* Progress Bar */}
      <div
        className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#F5EAE0]"
        role="progressbar"
        aria-valuenow={step}
        aria-valuemin={1}
        aria-valuemax={TOTAL_STEPS}
      >
        <div
          className="h-full rounded-full bg-[#C46555] transition-all duration-300 ease-out"
          style={{ width: `${(step / TOTAL_STEPS) * 100}%` }}
        />
      </div>

      {/* LANGKAH 1: SIKLUS MENSTRUASI */}
      {step === 1 && (
        <div className="mt-5 space-y-4 animate-fade-slide">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#2D2421]">
              Fase Siklus Menstruasi
            </h2>
            <p className="mt-1 text-xs text-[#6E5D57]">
              Pilih fase saat ini atau lewati jika kamu tidak sedang menghitung siklus.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {CYCLE_PHASES.map((phase) => {
              const selected = cyclePhase === phase.id;
              return (
                <button
                  key={phase.id}
                  type="button"
                  onClick={() => setCyclePhase(phase.id)}
                  aria-pressed={selected}
                  className={`flex min-h-[84px] flex-col items-start justify-between rounded-2xl border p-3.5 text-left transition active:scale-[0.98] ${
                    selected
                      ? `${phase.accentBg} ${phase.accentBorder} shadow-[0_2px_10px_rgba(196,101,85,0.10)]`
                      : "border-[#EFE4DA] bg-[#FFFDFB] hover:border-[#DECABB]"
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-1">
                    <span
                      className={`text-sm font-semibold leading-tight ${
                        selected ? phase.accentText : "text-[#2D2421]"
                      }`}
                    >
                      {phase.label}
                    </span>
                    {selected && (
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#C46555] text-white">
                        <Check className="h-3 w-3" aria-hidden="true" />
                      </span>
                    )}
                  </div>
                  <span className="mt-1 text-[11px] leading-snug text-[#6E5D57]">
                    {phase.shortDesc}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setCyclePhase("lewati")}
            aria-pressed={cyclePhase === "lewati"}
            className={`flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl border px-4 text-sm font-medium transition active:scale-[0.99] ${
              cyclePhase === "lewati"
                ? "border-[#587D64] bg-[#EDF5EF] text-[#466B52] font-semibold"
                : "border-dashed border-[#DFCFC0] bg-[#FFFBF7] text-[#6E5D57] hover:border-[#C9B3A0]"
            }`}
          >
            {cyclePhase === "lewati" && (
              <Check className="h-4 w-4" aria-hidden="true" />
            )}
            Lewati / Tidak menghitung
          </button>

          {/* Input Opsional Hari Siklus */}
          <div className="rounded-2xl border border-[#F3E9DF] bg-[#FFFBF7] p-3.5">
            <div className="flex items-center justify-between gap-3">
              <label
                htmlFor="cycle-day-input"
                className="text-xs font-semibold text-[#4B3E39]"
              >
                Hari siklus ke-berapa?{" "}
                <span className="font-normal text-[#8A7770]">(Opsional)</span>
              </label>
              <input
                id="cycle-day-input"
                type="number"
                inputMode="numeric"
                min={1}
                max={45}
                value={cycleDayText}
                onChange={(e) => setCycleDayText(e.target.value)}
                placeholder="1–35"
                className="min-h-[44px] w-24 rounded-xl border border-[#E5D7C9] bg-white px-3 text-center font-semibold text-[#2D2421] placeholder:font-normal placeholder:text-[#A8978F] focus:border-[#C46555] focus:outline-none"
              />
            </div>

            {estimatedPhase && estimatedPhase !== cyclePhase && (
              <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl bg-[#EDF5EF] px-3 py-2 text-xs text-[#466B52]">
                <span>
                  Hari ke-{parsedDay} umumnya masuk fase{" "}
                  <strong>{getPhaseLabel(estimatedPhase)}</strong>.
                </span>
                <button
                  type="button"
                  onClick={() => setCyclePhase(estimatedPhase)}
                  className="shrink-0 font-semibold underline underline-offset-2"
                >
                  Pakai
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setStep(2)}
            className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl bg-[#C46555] px-5 text-sm font-semibold text-white shadow-[0_3px_14px_rgba(196,101,85,0.24)] transition hover:bg-[#AE5243] active:scale-[0.99]"
          >
            Lanjut ke Mood &amp; Gejala
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* LANGKAH 2: MOOD & GEJALA FISIK */}
      {step === 2 && (
        <div className="mt-5 space-y-4 animate-fade-slide">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#2D2421]">
              Apa yang sedang kamu rasakan?
            </h2>
            <p className="mt-1 text-xs text-[#6E5D57]">
              Pilih satu atau beberapa gejala/mood yang terasa sekarang (boleh dilewati).
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {SYMPTOM_OPTIONS.map((sym) => {
              const selected = symptoms.includes(sym.id);
              return (
                <button
                  key={sym.id}
                  type="button"
                  onClick={() => toggleSymptom(sym.id)}
                  aria-pressed={selected}
                  className={`inline-flex min-h-[46px] items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition active:scale-[0.97] ${
                    selected
                      ? "border-[#C46555] bg-[#FDF0EC] text-[#B45344] font-semibold shadow-[0_2px_8px_rgba(196,101,85,0.12)]"
                      : "border-[#EFE4DA] bg-[#FFFDFB] text-[#3F342F] hover:border-[#DECABB]"
                  }`}
                >
                  <span aria-hidden="true">{sym.emoji}</span>
                  <span>{sym.label}</span>
                  {selected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                </button>
              );
            })}
          </div>

          <p className="text-xs text-[#7A6A64]">
            {symptoms.length === 0
              ? "Belum ada yang dipilih — tetap bisa lanjut ke langkah terakhir."
              : `${symptoms.length} kondisi dipilih.`}
          </p>

          <div className="flex gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="inline-flex min-h-[50px] items-center justify-center gap-1.5 rounded-2xl border border-[#E9DDD2] bg-white px-4 text-sm font-semibold text-[#6E5D57] transition hover:bg-[#FFF6EE]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Kembali
            </button>
            <button
              type="button"
              onClick={() => setStep(3)}
              className="flex min-h-[50px] flex-1 items-center justify-center gap-2 rounded-2xl bg-[#C46555] px-5 text-sm font-semibold text-white shadow-[0_3px_14px_rgba(196,101,85,0.24)] transition hover:bg-[#AE5243] active:scale-[0.99]"
            >
              Lanjut ke Konteks
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* LANGKAH 3: CUSTOM INPUT & LOKASI OPSIONAL */}
      {step === 3 && (
        <div className="mt-5 space-y-4 animate-fade-slide">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#2D2421]">
              Ada catatan tambahan?
            </h2>
            <p className="mt-1 text-xs text-[#6E5D57]">
              Tulis budget, cuaca, selera, atau lokasi agar rekomendasi &amp; pencarian Maps makin pas.
            </p>
          </div>

          {/* Ringkasan Alergi Tersimpan */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#F3E9DF] bg-[#FFFBF7] px-3.5 py-2.5">
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#7A6A64]">
                Alergi / Pantangan Aktif
              </p>
              <p className="mt-0.5 text-xs text-[#4B3E39] truncate">
                {combinedAllergies.length > 0
                  ? combinedAllergies.join(", ")
                  : "Belum diatur"}
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenAllergySheet}
              className="min-h-[36px] shrink-0 rounded-xl bg-white border border-[#E9DDD2] px-3 text-xs font-semibold text-[#C46555] hover:bg-[#FDF0EC]"
            >
              Ubah
            </button>
          </div>

          {/* Textarea Custom Input */}
          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="custom-context-input"
                className="text-xs font-semibold text-[#4B3E39]"
              >
                Ceritakan kondisimu (Opsional)
              </label>
              <span className="text-[11px] text-[#8A7770]">
                {customInput.length}/400
              </span>
            </div>
            <textarea
              id="custom-context-input"
              rows={3}
              maxLength={400}
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              placeholder="Contoh: Lagi hujan, budget di bawah 30 ribu, nggak mau terlalu pedas, pengen yang berkuah atau menu Jepang..."
              className="mt-1.5 w-full rounded-2xl border border-[#E9DDD2] bg-[#FFFDFB] p-3.5 text-[#2D2421] placeholder:text-[#A3928A] focus:border-[#C46555] focus:bg-white focus:outline-none"
            />
          </div>

          {/* Lokasi Opsional */}
          <div className="space-y-2.5 rounded-2xl border border-[#F3E9DF] bg-[#FFFBF7] p-3.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="manual-location-input"
                className="flex items-center gap-1.5 text-xs font-semibold text-[#4B3E39]"
              >
                <MapPin className="h-3.5 w-3.5 text-[#587D64]" aria-hidden="true" />
                Area / Kota untuk Google Maps (Opsional)
              </label>
              <button
                type="button"
                onClick={handleRequestGeolocation}
                disabled={geoStatus === "loading"}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#D8E7DC] bg-[#EDF5EF] px-2.5 text-xs font-semibold text-[#466B52] transition hover:bg-[#E1EFE5] disabled:opacity-60"
              >
                <LocateFixed className="h-3.5 w-3.5" aria-hidden="true" />
                {geoStatus === "loading" ? "Mencari..." : "Lokasiku"}
              </button>
            </div>

            <div className="relative">
              <input
                id="manual-location-input"
                type="text"
                maxLength={100}
                value={locationText}
                onChange={(e) => setLocationText(e.target.value)}
                placeholder="Misal: Tebet, BSD, Depok, Bandung..."
                className="min-h-[46px] w-full rounded-xl border border-[#E5D7C9] bg-white pl-3.5 pr-10 text-[#2D2421] placeholder:text-[#A3928A] focus:border-[#C46555] focus:outline-none"
              />
              {locationText && (
                <button
                  type="button"
                  onClick={() => setLocationText("")}
                  aria-label="Hapus teks lokasi"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-lg text-[#8A7770] hover:bg-[#FFF5EE]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>

            {geoStatus === "ready" && coordinates && (
              <p className="text-[11px] text-[#466B52]">
                ✓ Lokasi perangkat aktif ({coordinates.lat}, {coordinates.lng}). Google Maps akan otomatis mencari tempat terdekat darimu.
              </p>
            )}
            {geoStatus === "denied" && (
              <p className="text-[11px] text-[#8A6257]">
                Izin lokasi tidak aktif — tidak masalah, kamu bisa ketik nama area manual di atas atau langsung cari &ldquo;terdekat&rdquo;.
              </p>
            )}
            {geoStatus === "unsupported" && (
              <p className="text-[11px] text-[#8A6257]">
                Browser belum mendukung deteksi lokasi otomatis. Ketik nama area secara manual di atas ya.
              </p>
            )}
          </div>

          <div className="flex gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="inline-flex min-h-[50px] items-center justify-center gap-1.5 rounded-2xl border border-[#E9DDD2] bg-white px-4 text-sm font-semibold text-[#6E5D57] transition hover:bg-[#FFF6EE]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Kembali
            </button>
            <button
              type="submit"
              className="flex min-h-[50px] flex-1 items-center justify-center gap-2 rounded-2xl bg-[#C46555] px-5 text-sm font-semibold text-white shadow-[0_4px_16px_rgba(196,101,85,0.28)] transition hover:bg-[#AE5243] active:scale-[0.99]"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Cari Rekomendasi
            </button>
          </div>
        </div>
      )}
    </form>
  );
}
