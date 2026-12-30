"use client";

import { CalendarHeart, Compass, Sparkles, X } from "lucide-react";
import type { ProfileMode } from "@/types/nourish";

interface ProfileModeGateProps {
  currentMode: ProfileMode | null;
  asModal?: boolean;
  onSelect: (mode: ProfileMode) => void;
  onClose?: () => void;
}

export function ProfileModeGate({
  currentMode,
  asModal = false,
  onSelect,
  onClose,
}: ProfileModeGateProps) {
  const cardContent = (
    <div className="rounded-3xl border border-[#F1E6DC] bg-white p-5 shadow-[0_6px_26px_rgba(45,36,33,0.06)] animate-fade-slide">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D8E7DC] bg-[#EDF5EF] px-3 py-1 text-[11px] font-semibold text-[#466B52]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Pilih Pengalamanmu
          </span>
          <h2 className="mt-2.5 font-serif text-xl font-semibold leading-snug text-[#2D2421]">
            Mau pakai NourishFlow dalam mode apa?
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[#6E5D57]">
            NourishFlow dirancang inklusif untuk semua gender. Pilih mode yang paling nyaman untukmu — bisa diubah kapan saja.
          </p>
        </div>

        {asModal && onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pilihan mode"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#6E5D57] hover:bg-[#FDF0EC]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="mt-4 space-y-3">
        <button
          type="button"
          onClick={() => onSelect("general")}
          className={`group flex w-full items-start gap-3.5 rounded-2xl border p-4 text-left transition active:scale-[0.99] ${
            currentMode === "general"
              ? "border-[#587D64] bg-[#EDF5EF] shadow-[0_2px_12px_rgba(88,125,100,0.12)]"
              : "border-[#EFE4DA] bg-[#FFFDFB] hover:border-[#C7DBC9] hover:bg-[#F7FBF8]"
          }`}
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#EDF5EF] text-[#466B52] border border-[#D8E7DC]">
            <Compass className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold text-[#2D2421]">
                Mode Umum (Semua Gender)
              </p>
              {currentMode === "general" && (
                <span className="rounded-full bg-[#587D64] px-2 py-0.5 text-[10px] font-semibold text-white">
                  Aktif
                </span>
              )}
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[#6E5D57]">
              Cocok untuk laki-laki maupun siapa saja yang bingung mau makan apa, butuh fokus kerja, pemulihan, olahraga, atau comfort food. Fitur siklus disembunyikan penuh.
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onSelect("cycle")}
          className={`group flex w-full items-start gap-3.5 rounded-2xl border p-4 text-left transition active:scale-[0.99] ${
            currentMode === "cycle"
              ? "border-[#C46555] bg-[#FDF0EC] shadow-[0_2px_12px_rgba(196,101,85,0.12)]"
              : "border-[#EFE4DA] bg-[#FFFDFB] hover:border-[#E5C6BE] hover:bg-[#FFF9F6]"
          }`}
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#FDF0EC] text-[#B45344] border border-[#F3D2C9]">
            <CalendarHeart className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold text-[#2D2421]">
                Mode Siklus Menstruasi
              </p>
              {currentMode === "cycle" && (
                <span className="rounded-full bg-[#C46555] px-2 py-0.5 text-[10px] font-semibold text-white">
                  Aktif
                </span>
              )}
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[#6E5D57]">
              Menyertakan pilihan fase siklus menstruasi, hari siklus opsional, gejala khusus siklus, dan panduan nutrisi tiap fase.
            </p>
          </div>
        </button>
      </div>

      <p className="mt-4 text-center text-[11px] text-[#8A7770]">
        Tersimpan lokal di perangkat ini saja — dapat diganti kapan saja di bagian atas atau tab Riwayat.
      </p>
    </div>
  );

  if (asModal) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#2D2421]/40 backdrop-blur-[2px] p-4"
        role="dialog"
        aria-modal="true"
        aria-label="Pilih mode profil NourishFlow"
      >
        <div className="w-full max-w-md">{cardContent}</div>
      </div>
    );
  }

  return cardContent;
}
