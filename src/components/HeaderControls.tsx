"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CalendarHeart, Check, ChevronDown, Compass } from "lucide-react";
import {
  PREFS_UPDATED_EVENT,
  getPreferences,
  savePreferences,
} from "@/lib/storage";
import type { ProfileMode } from "@/types/nourish";

export function HeaderControls() {
  const [profileMode, setProfileMode] = useState<ProfileMode | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const menuContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sync = () => {
      setProfileMode(getPreferences().profileMode);
    };
    sync();
    window.addEventListener(PREFS_UPDATED_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(PREFS_UPDATED_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  useEffect(() => {
    if (!dropdownOpen) return;

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [dropdownOpen]);

  const handleSelectMode = (mode: ProfileMode) => {
    const prefs = getPreferences();
    savePreferences({ ...prefs, profileMode: mode });
    setProfileMode(mode);
    setDropdownOpen(false);
  };

  return (
    <div ref={menuContainerRef} className="relative flex items-center gap-1.5">
      {profileMode && (
        <>
          <button
            type="button"
            onClick={() => setDropdownOpen((prev) => !prev)}
            aria-haspopup="menu"
            aria-expanded={dropdownOpen}
            title="Pilih mode profil (Umum / Siklus)"
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-2.5 text-[11px] font-semibold transition active:scale-[0.98] ${
              profileMode === "cycle"
                ? "border-[#F3D2C9] bg-[#FDF0EC] text-[#B45344] hover:border-[#E2B5A9]"
                : "border-[#D8E7DC] bg-[#EDF5EF] text-[#466B52] hover:border-[#B9D5C1]"
            }`}
          >
            {profileMode === "cycle" ? (
              <>
                <CalendarHeart className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Siklus</span>
              </>
            ) : (
              <>
                <Compass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Umum</span>
              </>
            )}
            <ChevronDown
              className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 ${
                dropdownOpen ? "rotate-180" : ""
              }`}
              aria-hidden="true"
            />
          </button>

          {dropdownOpen && (
            <div
              role="menu"
              aria-label="Pilih mode profil NourishFlow"
              className="absolute right-0 top-full z-50 mt-2.5 w-[min(18.5rem,calc(100vw-2rem))] origin-top-right rounded-2xl border border-[#E9DDD2] bg-white p-2 shadow-[0_12px_32px_rgba(45,36,33,0.14)] animate-fade-slide"
            >
              <div className="px-2.5 pb-1.5 pt-1">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8A7770]">
                  Mode Tampilan
                </p>
              </div>

              <div className="space-y-1.5">
                <button
                  type="button"
                  role="menuitemradio"
                  aria-checked={profileMode === "general"}
                  onClick={() => handleSelectMode("general")}
                  className={`flex w-full items-start gap-2.5 rounded-xl border p-2.5 text-left transition ${
                    profileMode === "general"
                      ? "border-[#587D64] bg-[#EDF5EF]"
                      : "border-transparent bg-[#FFFDFB] hover:border-[#E6DDD4] hover:bg-[#FAF6F1]"
                  }`}
                >
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#D8E7DC] bg-white text-[#466B52]">
                    <Compass className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#2D2421]">
                        Mode Umum (Semua Gender)
                      </span>
                      {profileMode === "general" && (
                        <Check
                          className="h-3.5 w-3.5 shrink-0 text-[#466B52]"
                          aria-hidden="true"
                        />
                      )}
                    </span>
                    <span className="mt-0.5 block text-[11px] leading-snug text-[#6E5D57]">
                      Fokus makan harian untuk siapa saja. Tampilan siklus disembunyikan penuh.
                    </span>
                  </span>
                </button>

                <button
                  type="button"
                  role="menuitemradio"
                  aria-checked={profileMode === "cycle"}
                  onClick={() => handleSelectMode("cycle")}
                  className={`flex w-full items-start gap-2.5 rounded-xl border p-2.5 text-left transition ${
                    profileMode === "cycle"
                      ? "border-[#C46555] bg-[#FDF0EC]"
                      : "border-transparent bg-[#FFFDFB] hover:border-[#E6DDD4] hover:bg-[#FAF6F1]"
                  }`}
                >
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#F3D2C9] bg-white text-[#B45344]">
                    <CalendarHeart className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#2D2421]">
                        Mode Siklus Menstruasi
                      </span>
                      {profileMode === "cycle" && (
                        <Check
                          className="h-3.5 w-3.5 shrink-0 text-[#C46555]"
                          aria-hidden="true"
                        />
                      )}
                    </span>
                    <span className="mt-0.5 block text-[11px] leading-snug text-[#6E5D57]">
                      Menyertakan fase siklus, hari siklus opsional &amp; panduan nutrisi siklus.
                    </span>
                  </span>
                </button>
              </div>
            </div>
          )}
        </>
      )}

      <Link
        href="/panduan"
        className="inline-flex min-h-[36px] items-center rounded-full border border-[#F1E6DC] bg-white px-3 text-xs font-medium text-[#6E5D57] transition hover:border-[#E4D1C2] hover:text-[#2D2421]"
      >
        {profileMode === "cycle" ? "Siklus 101" : "Panduan"}
      </Link>
    </div>
  );
}
