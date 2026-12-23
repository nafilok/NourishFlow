"use client";

import { useEffect, useState } from "react";
import { Download, PlusSquare, Share, Smartphone, X } from "lucide-react";
import { STORAGE_KEYS } from "@/lib/storage";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

export function InstallPwaBanner() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showIosGuide, setShowIosGuide] = useState(false);
  const [iosModalOpen, setIosModalOpen] = useState(false);
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const alreadyDismissed =
      window.localStorage.getItem(STORAGE_KEYS.INSTALL_DISMISSED) === "1";

    // Deteksi apakah sudah dibuka dalam mode Home Screen / Standalone
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;

    if (isStandalone || alreadyDismissed) {
      setDismissed(true);
      return;
    }

    const ua = window.navigator.userAgent;
    const isIos =
      /iPad|iPhone|iPod/i.test(ua) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const isSafari = /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS/i.test(ua);

    if (isIos && isSafari) {
      setShowIosGuide(true);
      setDismissed(false);
    }

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setDismissed(false);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
    };
  }, []);

  const handleDismiss = () => {
    setDismissed(true);
    setIosModalOpen(false);
    try {
      window.localStorage.setItem(STORAGE_KEYS.INSTALL_DISMISSED, "1");
    } catch {
      // noop
    }
  };

  const handleInstallAndroid = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    setDismissed(true);
  };

  if (dismissed || (!showIosGuide && !deferredPrompt)) {
    return null;
  }

  return (
    <>
      <div className="mb-4 rounded-2xl border border-[#F1E6DC] bg-white/95 p-3.5 shadow-[0_2px_12px_rgba(45,36,33,0.04)] animate-fade-slide">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FDF0EC] text-[#C46555]">
              <Smartphone className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#2D2421] leading-snug">
                Pasang di Layar Utama
              </p>
              <p className="text-xs text-[#6E5D57] leading-snug">
                Akses 1 ketukan seperti aplikasi &amp; tetap jalan offline.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {deferredPrompt ? (
              <button
                type="button"
                onClick={handleInstallAndroid}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#C46555] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#AE5243] active:scale-[0.98]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Pasang
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setIosModalOpen(true)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#FDF0EC] px-3 py-2 text-xs font-semibold text-[#B45344] transition hover:bg-[#F9E2DB] active:scale-[0.98]"
              >
                Cara iOS
              </button>
            )}
            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Tutup ajakan pasang aplikasi"
              className="flex h-10 w-10 items-center justify-center rounded-xl text-[#8A7770] transition hover:bg-[#FFF5EE] hover:text-[#2D2421]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {iosModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#2D2421]/40 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ios-install-title"
        >
          <div className="w-full max-w-md rounded-3xl border border-[#F1E6DC] bg-[#FFFBF7] p-5 shadow-xl animate-fade-slide">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="ios-install-title"
                  className="font-serif text-lg font-semibold text-[#2D2421]"
                >
                  Pasang NourishFlow di iPhone / iPad
                </h2>
                <p className="mt-1 text-xs text-[#6E5D57]">
                  Ikuti 2 langkah singkat ini langsung dari browser Safari:
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIosModalOpen(false)}
                aria-label="Tutup panduan"
                className="flex h-11 w-11 items-center justify-center rounded-full text-[#6E5D57] hover:bg-[#FDF0EC]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <ol className="mt-4 space-y-3 text-sm text-[#2D2421]">
              <li className="flex items-start gap-3 rounded-2xl border border-[#F1E6DC] bg-white p-3.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FDF0EC] text-[#C46555]">
                  <Share className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-semibold">1. Ketuk tombol Bagikan (Share)</p>
                  <p className="mt-0.5 text-xs text-[#6E5D57]">
                    Ikon kotak dengan panah ke atas di bagian bawah layar Safari.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3 rounded-2xl border border-[#F1E6DC] bg-white p-3.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EDF5EF] text-[#587D64]">
                  <PlusSquare className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-semibold">2. Pilih &ldquo;Tambah ke Layar Utama&rdquo;</p>
                  <p className="mt-0.5 text-xs text-[#6E5D57]">
                    (Add to Home Screen), lalu ketuk <strong>Tambah</strong> di pojok kanan atas.
                  </p>
                </div>
              </li>
            </ol>

            <button
              type="button"
              onClick={() => setIosModalOpen(false)}
              className="mt-5 w-full min-h-[48px] rounded-2xl bg-[#C46555] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#AE5243]"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}
    </>
  );
}
