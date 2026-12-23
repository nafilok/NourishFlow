"use client";

import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { LOADING_MESSAGES } from "@/lib/constants";

export function LoadingWarmState() {
  const [msgIndex, setMsgIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setMsgIndex((prev) => (prev + 1) % LOADING_MESSAGES.length);
    }, 2200);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section
      aria-live="polite"
      aria-busy="true"
      className="space-y-4 animate-fade-slide"
    >
      <div className="rounded-3xl border border-[#F1E6DC] bg-white p-5 text-center shadow-[0_2px_14px_rgba(45,36,33,0.03)]">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FDF0EC] text-[#C46555] animate-soft-pulse">
          <Sparkles className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="mt-3 font-serif text-lg font-semibold text-[#2D2421]">
          Meracik pilihan untukmu...
        </h2>
        <p className="mt-1.5 text-sm text-[#6E5D57] leading-relaxed">
          {LOADING_MESSAGES[msgIndex]}
        </p>
      </div>

      {[0, 1, 2].map((idx) => (
        <div
          key={idx}
          className="rounded-3xl border border-[#F1E6DC] bg-white p-5 shadow-[0_2px_12px_rgba(45,36,33,0.03)]"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="h-6 w-2/3 rounded-lg bg-[#F5EAE0] animate-pulse" />
            <div className="h-10 w-10 rounded-full bg-[#F5EAE0] animate-pulse" />
          </div>
          <div className="mt-3 h-6 w-44 rounded-full bg-[#EDF5EF] animate-pulse" />
          <div className="mt-3 space-y-2">
            <div className="h-4 w-full rounded bg-[#F5EAE0] animate-pulse" />
            <div className="h-4 w-5/6 rounded bg-[#F5EAE0] animate-pulse" />
          </div>
          <div className="mt-4 h-12 w-full rounded-2xl bg-[#FDF0EC] animate-pulse" />
          <div className="mt-4 h-12 w-full rounded-2xl bg-[#F3DDD6] animate-pulse" />
        </div>
      ))}
    </section>
  );
}
