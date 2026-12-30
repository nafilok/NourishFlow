"use client";

import { AlertTriangle, Power, RefreshCw, Sparkles, WifiOff } from "lucide-react";
import type { ApiConnectionState } from "@/types/nourish";

interface AiStatusBarProps {
  connectionState: ApiConnectionState;
  aiEnabled: boolean;
  statusMessage: string;
  modelName?: string;
  isChecking: boolean;
  onRefresh: () => void;
  onToggleAi: (enable: boolean) => void;
}

export function AiStatusBar({
  connectionState,
  aiEnabled,
  statusMessage,
  modelName,
  isChecking,
  onRefresh,
  onToggleAi,
}: AiStatusBarProps) {
  const getVisuals = () => {
    switch (connectionState) {
      case "ready":
        return {
          container: "border-[#CBE0D1] bg-[#EDF5EF]/90",
          dot: "bg-[#3F7A52]",
          badgeText: "text-[#365C43]",
          label: "AI Ready",
          icon: <Sparkles className="h-3.5 w-3.5 text-[#466B52]" aria-hidden="true" />,
        };
      case "checking":
        return {
          container: "border-[#E9DDD2] bg-[#FFFBF7]",
          dot: "bg-[#C48B55] animate-pulse",
          badgeText: "text-[#6E5D57]",
          label: "Mengecek AI...",
          icon: <RefreshCw className="h-3.5 w-3.5 animate-spin text-[#8A7770]" aria-hidden="true" />,
        };
      case "offline":
        return {
          container: "border-[#E6DDD4] bg-[#F7F3EF]",
          dot: "bg-[#8A7770]",
          badgeText: "text-[#574943]",
          label: "Offline (Mode Cepat)",
          icon: <WifiOff className="h-3.5 w-3.5 text-[#7A6A64]" aria-hidden="true" />,
        };
      case "ai_disabled":
        return {
          container: "border-[#E9DDD2] bg-[#FFFBF7]",
          dot: "bg-[#A8978F]",
          badgeText: "text-[#6E5D57]",
          label: "AI Nonaktif (Mode Cepat)",
          icon: <Power className="h-3.5 w-3.5 text-[#8A7770]" aria-hidden="true" />,
        };
      case "quota_exceeded":
        return {
          container: "border-[#EED9B3] bg-[#FBF4E6]",
          dot: "bg-[#C48B3B]",
          badgeText: "text-[#8F6024]",
          label: "Limit Kuota AI (429 · Offline)",
          icon: <AlertTriangle className="h-3.5 w-3.5 text-[#B47A29]" aria-hidden="true" />,
        };
      case "no_api_key":
      case "unavailable":
      default:
        return {
          container: "border-[#F1C4BA] bg-[#FDF0EC]/85",
          dot: "bg-[#C46555]",
          badgeText: "text-[#B44637]",
          label:
            connectionState === "no_api_key"
              ? "API Belum Disetel (Offline)"
              : "API Belum Siap (Offline)",
          icon: <AlertTriangle className="h-3.5 w-3.5 text-[#C46555]" aria-hidden="true" />,
        };
    }
  };

  const visuals = getVisuals();

  return (
    <div
      role="status"
      aria-live="polite"
      className={`rounded-2xl border px-3.5 py-2.5 transition-colors ${visuals.container}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`h-2.5 w-2.5 shrink-0 rounded-full ${visuals.dot}`}
            aria-hidden="true"
          />
          {visuals.icon}
          <span className={`text-xs font-semibold ${visuals.badgeText}`}>
            {visuals.label}
          </span>
          {connectionState === "ready" && modelName && (
            <span className="hidden sm:inline-block rounded-full bg-white/80 px-2 py-0.5 text-[10px] font-medium text-[#466B52]">
              {modelName}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onRefresh}
            disabled={isChecking}
            title="Cek ulang koneksi & kesiapan Gemini API"
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-[#E5D7C9] bg-white px-2.5 text-[11px] font-semibold text-[#574943] transition hover:border-[#C46555] hover:text-[#B45344] disabled:opacity-60"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isChecking ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            <span>Refresh API</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleAi(!aiEnabled)}
            disabled={isChecking}
            aria-pressed={aiEnabled}
            className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-xl px-2.5 text-[11px] font-semibold transition active:scale-[0.98] disabled:opacity-60 ${
              aiEnabled
                ? "border border-[#CBE0D1] bg-white text-[#466B52] hover:bg-[#F3FAF5]"
                : "bg-[#C46555] text-white shadow-xs hover:bg-[#AE5243]"
            }`}
          >
            <Power className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{aiEnabled ? "AI On" : "Nyalakan AI"}</span>
          </button>
        </div>
      </div>

      {statusMessage && (
        <p className="mt-1.5 text-[11px] leading-snug text-[#6E5D57]">
          {statusMessage}
        </p>
      )}
    </div>
  );
}
