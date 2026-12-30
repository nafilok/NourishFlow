import type { Metadata } from "next";
import { PhaseGuideView } from "@/components/PhaseGuideView";

export const metadata: Metadata = {
  title: "Panduan Nutrisi",
  description:
    "Ringkasan edukatif singkat mengenai fokus nutrisi harian untuk berbagai situasi tubuh dan aktivitas.",
};

export default function PanduanPage() {
  return <PhaseGuideView />;
}
