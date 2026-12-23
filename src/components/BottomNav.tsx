"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Clock, Sparkles } from "lucide-react";

const NAV_ITEMS = [
  {
    href: "/",
    label: "Rekomendasi",
    icon: Sparkles,
  },
  {
    href: "/riwayat",
    label: "Riwayat",
    icon: Clock,
  },
  {
    href: "/panduan",
    label: "Panduan",
    icon: BookOpen,
  },
] as const;

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navigasi utama"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#F1E6DC] bg-white/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)]"
    >
      <div className="mx-auto grid max-w-xl grid-cols-3 px-2 py-1.5">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const isActive =
            href === "/" ? pathname === "/" : pathname.startsWith(href);

          return (
            <Link
              key={href}
              href={href}
              aria-current={isActive ? "page" : undefined}
              className={`group flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-2xl px-2 py-1.5 transition-colors ${
                isActive
                  ? "text-[#C46555]"
                  : "text-[#7A6A64] hover:text-[#2D2421]"
              }`}
            >
              <span
                className={`flex h-7 w-12 items-center justify-center rounded-full transition-colors ${
                  isActive ? "bg-[#FDF0EC]" : "group-hover:bg-[#FFF5EE]"
                }`}
              >
                <Icon
                  className="h-[19px] w-[19px]"
                  strokeWidth={isActive ? 2.25 : 1.9}
                  aria-hidden="true"
                />
              </span>
              <span
                className={`text-[11px] leading-none tracking-tight ${
                  isActive ? "font-semibold" : "font-medium"
                }`}
              >
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
