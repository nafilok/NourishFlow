"use client";

import { useEffect } from "react";

export function PwaRegistrar() {
  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      "serviceWorker" in navigator &&
      window.location.protocol !== "file:"
    ) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Registrasi SW opsional; aplikasi tetap berjalan penuh tanpa SW
      });
    }
  }, []);

  return null;
}
