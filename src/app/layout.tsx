import type { Metadata, Viewport } from "next";
import { Lora, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/AppShell";
import { PwaRegistrar } from "@/components/PwaRegistrar";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const lora = Lora({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-lora",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#FFFBF7",
};

export const metadata: Metadata = {
  title: {
    default: "NourishFlow — Rekomendasi Makanan Adaptif untuk Semua",
    template: "%s · NourishFlow",
  },
  description:
    "Aplikasi pendamping harian universal gender berbahasa Indonesia untuk membantu memilih makanan yang pas sesuai kondisi tubuh, mood, gejala custom, riwayat makan, kisaran harga, dan info parkir mobil.",
  applicationName: "NourishFlow",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    title: "NourishFlow",
    statusBarStyle: "default",
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [
      { url: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512x512.png", sizes: "512x512", type: "image/png" },
      { url: "/icons/icon.svg", type: "image/svg+xml" },
    ],
    apple: [
      { url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
      { url: "/icons/apple-touch-icon-167.png", sizes: "167x167", type: "image/png" },
      { url: "/icons/apple-touch-icon-152.png", sizes: "152x152", type: "image/png" },
    ],
  },
  other: {
    "apple-mobile-web-app-capable": "yes",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${plusJakarta.variable} ${lora.variable}`}
    >
      <body className="font-sans antialiased text-[#2D2421] selection:bg-[#FDF0EC] selection:text-[#B45344]">
        <PwaRegistrar />
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
