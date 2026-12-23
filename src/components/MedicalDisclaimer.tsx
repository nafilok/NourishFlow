import { Info } from "lucide-react";

interface MedicalDisclaimerProps {
  compact?: boolean;
}

export function MedicalDisclaimer({ compact = false }: MedicalDisclaimerProps) {
  return (
    <aside
      aria-label="Informasi edukatif"
      className={`rounded-2xl border border-[#F1E6DC] bg-white/80 text-[#6E5D57] ${
        compact ? "px-3.5 py-3 text-xs leading-relaxed" : "p-4 text-xs sm:text-sm leading-relaxed"
      }`}
    >
      <div className="flex items-start gap-2.5">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#587D64]" aria-hidden="true" />
        <p>
          <span className="font-semibold text-[#2D2421]">Catatan ringan:</span>{" "}
          Rekomendasi di NourishFlow bersifat edukatif dan dukungan kenyamanan harian, bukan
          pengganti saran medis profesional maupun penentu utama keputusan kesehatan.
        </p>
      </div>
    </aside>
  );
}
