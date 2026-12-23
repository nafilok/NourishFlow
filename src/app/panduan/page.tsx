import type { Metadata } from "next";
import { PhaseGuideView } from "@/components/PhaseGuideView";

export const metadata: Metadata = {
  title: "Panduan Siklus",
  description:
    "Ringkasan edukatif singkat mengenai fokus nutrisi di setiap fase siklus menstruasi.",
};

export default function PanduanPage() {
  return <PhaseGuideView />;
}
