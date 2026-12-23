import Link from "next/link";
import { BottomNav } from "./BottomNav";

function BrandMark() {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="64" height="64" rx="18" fill="#FDF0EC" />
      <path d="M31.5 31C31 22 25 17 19 18C19 24.5 23.5 30.8 31.5 31Z" fill="#587D64" />
      <path d="M32.5 31C33 21 39.5 16 45.5 17.5C45.2 24.5 40.5 30.8 32.5 31Z" fill="#7CA086" />
      <path d="M16 32.5H48C48 41.5 41.2 47.5 32 47.5C22.8 47.5 16 41.5 16 32.5Z" fill="#C46555" />
      <rect x="14.5" y="31" width="35" height="3.2" rx="1.6" fill="#D87D6D" />
      <rect x="25.5" y="47" width="13" height="2.6" rx="1.3" fill="#A95041" />
    </svg>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-[100dvh] flex flex-col">
      <header className="sticky top-0 z-30 border-b border-[#F1E6DC]/80 bg-[#FFFBF7]/90 backdrop-blur-md pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex h-14 max-w-xl items-center justify-between px-4">
          <Link
            href="/"
            className="flex items-center gap-2.5 rounded-xl py-1 focus-visible:outline-2 focus-visible:outline-[#C46555]"
          >
            <BrandMark />
            <div className="flex flex-col">
              <span className="font-serif text-lg font-semibold leading-none tracking-tight text-[#C46555]">
                NourishFlow
              </span>
              <span className="mt-0.5 text-[11px] font-medium leading-none text-[#7A6A64]">
                Nyaman di tubuhmu hari ini
              </span>
            </div>
          </Link>

          <Link
            href="/panduan"
            className="inline-flex min-h-[36px] items-center rounded-full border border-[#F1E6DC] bg-white px-3 text-xs font-medium text-[#6E5D57] transition hover:border-[#E4D1C2] hover:text-[#2D2421]"
          >
            Siklus 101
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-xl flex-1 px-4 pt-5 pb-[calc(6.25rem+env(safe-area-inset-bottom))]">
        {children}
      </main>

      <BottomNav />
    </div>
  );
}
