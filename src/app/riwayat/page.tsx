import type { Metadata } from "next";
import { HistoryView } from "@/components/HistoryView";

export const metadata: Metadata = {
  title: "Riwayat & Favorit",
  description:
    "Lihat riwayat check-in harian, makanan favorit, dan atur alergi/pantangan secara lokal di perangkatmu.",
};

export default function RiwayatPage() {
  return <HistoryView />;
}
