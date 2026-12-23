"use client";

import { useState } from "react";
import { Check, Plus, ShieldAlert, X } from "lucide-react";
import { COMMON_ALLERGIES } from "@/lib/constants";
import type { UserPreferences } from "@/types/nourish";

interface AllergySheetProps {
  open: boolean;
  preferences: UserPreferences;
  onClose: () => void;
  onSave: (next: UserPreferences) => void;
}

export function AllergySheet({
  open,
  preferences,
  onClose,
  onSave,
}: AllergySheetProps) {
  const [selectedAllergies, setSelectedAllergies] = useState<string[]>(
    preferences.allergies
  );
  const [customAvoidances, setCustomAvoidances] = useState<string[]>(
    preferences.customAvoidances
  );
  const [customDraft, setCustomDraft] = useState("");

  if (!open) return null;

  const toggleAllergy = (id: string) => {
    setSelectedAllergies((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const addCustomAvoidance = () => {
    const clean = customDraft.trim().slice(0, 40);
    if (!clean) return;
    if (
      !customAvoidances.some(
        (item) => item.toLowerCase() === clean.toLowerCase()
      )
    ) {
      setCustomAvoidances((prev) => [...prev, clean]);
    }
    setCustomDraft("");
  };

  const removeCustom = (val: string) => {
    setCustomAvoidances((prev) => prev.filter((item) => item !== val));
  };

  const handleSave = () => {
    onSave({
      ...preferences,
      allergies: selectedAllergies,
      customAvoidances,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#2D2421]/40 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="allergy-sheet-title"
    >
      <div className="w-full max-w-lg max-h-[88dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl border border-[#F1E6DC] bg-[#FFFBF7] p-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] shadow-xl animate-fade-slide">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FDF0EC] text-[#C46555]">
              <ShieldAlert className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="allergy-sheet-title"
                className="font-serif text-lg font-semibold text-[#2D2421]"
              >
                Alergi &amp; Pantangan
              </h2>
              <p className="text-xs text-[#6E5D57]">
                Tersimpan otomatis di browsermu saja, ikut disaring di setiap rekomendasi.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pengaturan alergi"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#6E5D57] hover:bg-[#FDF0EC]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#7A6A64]">
            Pilihan Umum
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {COMMON_ALLERGIES.map((item) => {
              const active = selectedAllergies.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleAllergy(item.id)}
                  aria-pressed={active}
                  className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-medium transition active:scale-[0.98] ${
                    active
                      ? "border-[#C46555] bg-[#FDF0EC] text-[#B45344]"
                      : "border-[#E9DDD2] bg-white text-[#4B3E39] hover:border-[#D7C3B3]"
                  }`}
                >
                  {active && <Check className="h-4 w-4" aria-hidden="true" />}
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-5">
          <label
            htmlFor="custom-avoidance-input"
            className="block text-xs font-semibold uppercase tracking-wide text-[#7A6A64]"
          >
            Pantangan Lain (Opsional)
          </label>
          <div className="mt-2 flex gap-2">
            <input
              id="custom-avoidance-input"
              type="text"
              value={customDraft}
              onChange={(e) => setCustomDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addCustomAvoidance();
                }
              }}
              placeholder="Contoh: santan, kol, kopi..."
              maxLength={40}
              className="min-h-[46px] flex-1 rounded-2xl border border-[#E9DDD2] bg-white px-3.5 text-[#2D2421] placeholder:text-[#A3928A] focus:border-[#C46555] focus:outline-none"
            />
            <button
              type="button"
              onClick={addCustomAvoidance}
              className="inline-flex min-h-[46px] min-w-[46px] items-center justify-center rounded-2xl border border-[#E9DDD2] bg-white px-3.5 text-sm font-semibold text-[#C46555] transition hover:bg-[#FDF0EC]"
              aria-label="Tambah pantangan"
            >
              <Plus className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          {customAvoidances.length > 0 && (
            <div className="mt-2.5 flex flex-wrap gap-2">
              {customAvoidances.map((item) => (
                <span
                  key={item}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[#E9DDD2] bg-[#FDF0EC] pl-3 pr-2 text-xs font-medium text-[#B45344]"
                >
                  {item}
                  <button
                    type="button"
                    onClick={() => removeCustom(item)}
                    aria-label={`Hapus ${item}`}
                    className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-[#F7DDD5]"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="mt-6 flex gap-2.5">
          <button
            type="button"
            onClick={() => {
              setSelectedAllergies([]);
              setCustomAvoidances([]);
            }}
            className="min-h-[48px] rounded-2xl border border-[#E9DDD2] bg-white px-4 text-sm font-semibold text-[#6E5D57] transition hover:bg-[#FFF5EE]"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="min-h-[48px] flex-1 rounded-2xl bg-[#C46555] px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-[#AE5243] active:scale-[0.99]"
          >
            Simpan Preferensi
          </button>
        </div>
      </div>
    </div>
  );
}
