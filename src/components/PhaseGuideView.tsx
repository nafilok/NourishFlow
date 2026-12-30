"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronDown, Leaf, Sparkles, UtensilsCrossed, Wind } from "lucide-react";
import { GENERAL_NUTRITION_GUIDES, PHASE_GUIDES } from "@/lib/constants";
import { PREFS_UPDATED_EVENT, getPreferences } from "@/lib/storage";
import type { ProfileMode } from "@/types/nourish";
import { MedicalDisclaimer } from "./MedicalDisclaimer";

export function PhaseGuideView() {
  const [profileMode, setProfileMode] = useState<ProfileMode>("general");
  const [cycleSubTab, setCycleSubTab] = useState<"siklus" | "harian">("siklus");
  const [openId, setOpenId] = useState<string>("aktivitas_padat");

  useEffect(() => {
    const syncMode = () => {
      const saved = getPreferences().profileMode;
      const effective: ProfileMode = saved === "cycle" ? "cycle" : "general";
      setProfileMode(effective);
      setOpenId(effective === "cycle" ? "menstruasi" : "aktivitas_padat");
    };
    syncMode();
    window.addEventListener(PREFS_UPDATED_EVENT, syncMode);
    return () => {
      window.removeEventListener(PREFS_UPDATED_EVENT, syncMode);
    };
  }, []);

  const showCycleGuides = profileMode === "cycle" && cycleSubTab === "siklus";
  const guides = showCycleGuides ? PHASE_GUIDES : GENERAL_NUTRITION_GUIDES;

  const handleSubTabChange = (tab: "siklus" | "harian") => {
    setCycleSubTab(tab);
    setOpenId(tab === "siklus" ? "menstruasi" : "aktivitas_padat");
  };

  return (
    <div className="space-y-5 animate-fade-slide">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D8E7DC] bg-[#EDF5EF] px-3 py-1 text-xs font-semibold text-[#466B52]">
          <Leaf className="h-3.5 w-3.5" aria-hidden="true" />
          {showCycleGuides ? "Panduan Nutrisi Siklus" : "Panduan Nutrisi Harian"}
        </span>
        <h1 className="mt-2.5 font-serif text-2xl font-semibold text-[#2D2421]">
          {showCycleGuides
            ? "Kenali Kebutuhan Tubuh di Setiap Fase"
            : "Kenali Asupan Tepat untuk Setiap Situasi"}
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-[#6E5D57]">
          {showCycleGuides
            ? "Setiap fase siklus menstruasi membawa ritme hormon dan selera makan yang berbeda. Gunakan panduan ringkas ini sebagai inspirasi harian yang fleksibel."
            : "Jadwal kerja padat, kurang fit, habis olahraga, atau butuh comfort food — setiap kondisi tubuh punya kebutuhan makan berbeda. Gunakan panduan singkat ini sebagai inspirasi harian."}
        </p>
      </div>

      {/* Di Mode Siklus, user bisa melihat panduan Siklus maupun Panduan Harian Umum.
          Di Mode Umum, tab siklus disembunyikan penuh sesuai preferensi profil. */}
      {profileMode === "cycle" && (
        <div
          role="tablist"
          aria-label="Pilih topik panduan"
          className="grid grid-cols-2 rounded-2xl border border-[#F1E6DC] bg-white p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={cycleSubTab === "siklus"}
            onClick={() => handleSubTabChange("siklus")}
            className={`min-h-[42px] rounded-xl text-xs font-semibold transition ${
              cycleSubTab === "siklus"
                ? "bg-[#FDF0EC] text-[#B45344]"
                : "text-[#6E5D57] hover:text-[#2D2421]"
            }`}
          >
            Fase Siklus
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={cycleSubTab === "harian"}
            onClick={() => handleSubTabChange("harian")}
            className={`min-h-[42px] rounded-xl text-xs font-semibold transition ${
              cycleSubTab === "harian"
                ? "bg-[#EDF5EF] text-[#3F634A]"
                : "text-[#6E5D57] hover:text-[#2D2421]"
            }`}
          >
            Situasi Harian
          </button>
        </div>
      )}

      <div className="space-y-3">
        {guides.map((guide) => {
          const isOpen = openId === guide.id;
          return (
            <section
              key={guide.id}
              className="overflow-hidden rounded-3xl border border-[#F1E6DC] bg-white shadow-[0_2px_14px_rgba(45,36,33,0.03)]"
            >
              <button
                type="button"
                onClick={() => setOpenId(isOpen ? "" : guide.id)}
                aria-expanded={isOpen}
                className="flex min-h-[68px] w-full items-center justify-between gap-3 p-4 text-left transition hover:bg-[#FFFDFB]"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-serif text-lg font-semibold text-[#2D2421]">
                      {guide.title}
                    </h2>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${guide.badgeClass}`}
                    >
                      {guide.subtitleBadge}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#6E5D57]">{guide.tagline}</p>
                </div>

                <ChevronDown
                  className={`h-5 w-5 shrink-0 text-[#8A7770] transition-transform duration-200 ${
                    isOpen ? "rotate-180 text-[#C46555]" : ""
                  }`}
                  aria-hidden="true"
                />
              </button>

              {isOpen && (
                <div className="space-y-4 border-t border-[#F4EAE1] px-4 pb-5 pt-4 animate-fade-slide">
                  <p className="text-sm leading-relaxed text-[#574943]">
                    {guide.bodySummary}
                  </p>

                  <div className="rounded-2xl bg-[#EDF5EF]/70 p-3.5">
                    <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#466B52]">
                      <Leaf className="h-3.5 w-3.5" aria-hidden="true" />
                      Fokus Nutrisi Utama
                    </h3>
                    <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#3B5242]">
                      {guide.keyNutrients.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <span aria-hidden="true">•</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-2xl bg-[#FFFBF7] border border-[#F4EAE1] p-3.5">
                    <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#B45344]">
                      <UtensilsCrossed className="h-3.5 w-3.5" aria-hidden="true" />
                      Ide Menu yang Mudah Dicari
                    </h3>
                    <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#574943]">
                      {guide.recommendedFoods.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <span aria-hidden="true">•</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-2xl bg-[#FDF0EC]/65 p-3.5">
                    <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#9A4E41]">
                      <Wind className="h-3.5 w-3.5" aria-hidden="true" />
                      Sebaiknya Dikurangi Sementara
                    </h3>
                    <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#6E4942]">
                      {guide.gentleLimits.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <span aria-hidden="true">•</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </section>
          );
        })}
      </div>

      {/* CTA kembali ke Quick Check-in */}
      <div className="rounded-3xl border border-[#F1E6DC] bg-white p-5 text-center">
        <p className="font-serif text-lg font-semibold text-[#2D2421]">
          Bingung mau makan apa sekarang?
        </p>
        <p className="mt-1 text-xs text-[#6E5D57]">
          Lakukan check-in 30 detik untuk dapat 3 ide menu pas, lengkap dengan kisaran harga &amp; info parkir mobil.
        </p>
        <Link
          href="/"
          className="mt-4 inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-[#C46555] px-5 text-sm font-semibold text-white transition hover:bg-[#AE5243]"
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          Check-in Sekarang
        </Link>
      </div>

      <MedicalDisclaimer />
    </div>
  );
}
