import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import {
  clearGeminiCooldowns,
  getActiveDisplayModel,
  getCandidateModels,
  getOverallCooldownSummary,
  isAuthOrNetworkFatalError,
  isNotFoundModelError,
  isQuotaOrRateLimitError,
  markModelNotFound,
  markModelWorking,
} from "@/lib/geminiHealth";
import type { ApiStatusResponse } from "@/types/nourish";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PROBE_TIMEOUT_MS = 7000;

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T | null> {
  return Promise.race([
    promise,
    new Promise<null>((resolve) => {
      setTimeout(() => resolve(null), ms);
    }),
  ]);
}

export async function GET(request: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const displayModel = getActiveDisplayModel();
  const shouldProbe = request.nextUrl.searchParams.get("probe") === "1";
  const forceReset = request.nextUrl.searchParams.get("reset") === "1";
  const checkedAt = new Date().toISOString();

  if (!apiKey) {
    const body: ApiStatusResponse = {
      configured: false,
      reachable: false,
      status: "no_api_key",
      model: displayModel,
      message: "GEMINI_API_KEY belum diatur di server. Aplikasi berjalan di Mode Cepat (Offline).",
      checkedAt,
    };
    return NextResponse.json(body, {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    });
  }

  // Jika user klik tombol Refresh API (reset=1), bersihkan catatan cooldown 429/503 sementara
  if (forceReset) {
    clearGeminiCooldowns();
  }

  const cooldownSummary = getOverallCooldownSummary();
  if (!cooldownSummary.anyAvailable && cooldownSummary.minRetrySec > 0) {
    const body: ApiStatusResponse = {
      configured: true,
      reachable: false,
      status: "quota_exceeded",
      model: displayModel,
      retryAfterSec: cooldownSummary.minRetrySec,
      message: `Kuota permintaan Gemini API (429 Too Many Requests) sedang penuh. Coba lagi dalam ±${cooldownSummary.minRetrySec} detik atau pakai Mode Cepat.`,
      checkedAt,
    };
    return NextResponse.json(body, {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    });
  }

  // Cek status default tanpa ?probe=1: TIDAK memakan kuota API Google sama sekali
  if (!shouldProbe) {
    const body: ApiStatusResponse = {
      configured: true,
      reachable: true,
      status: "ready",
      model: displayModel,
      message: `AI Ready · siap menerima prompt (${displayModel}).`,
      checkedAt,
    };
    return NextResponse.json(body, {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    });
  }

  // Dengan ?probe=1 (hanya saat user klik Refresh API / Nyalakan AI):
  // Lakukan cek ringan via models.get & ingat model yang aktif agar tidak kena 404 lagi
  const ai = new GoogleGenAI({ apiKey });
  const candidates = getCandidateModels();

  let lastErrorMessage = "Tidak dapat menjangkau server Gemini API saat ini.";
  let quotaHit = false;

  for (const modelName of candidates) {
    try {
      const modelInfo = await withTimeout(
        ai.models.get({ model: modelName }),
        PROBE_TIMEOUT_MS
      );
      if (modelInfo) {
        markModelWorking(modelName);
        const body: ApiStatusResponse = {
          configured: true,
          reachable: true,
          status: "ready",
          model: modelName,
          message: `AI Ready · terhubung ke ${modelName}.`,
          checkedAt: new Date().toISOString(),
        };
        return NextResponse.json(body, {
          status: 200,
          headers: { "Cache-Control": "no-store" },
        });
      }
      lastErrorMessage = "Koneksi ke Gemini API timeout. Coba tekan Refresh API lagi.";
      break;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      lastErrorMessage = msg;

      if (isNotFoundModelError(msg)) {
        markModelNotFound(modelName);
        continue;
      }
      if (isQuotaOrRateLimitError(msg)) {
        quotaHit = true;
        lastErrorMessage =
          "Kuota Gemini API (429 Too Many Requests) sedang penuh di Google AI Studio. Tunggu ±1 menit lalu tekan Refresh API.";
        break;
      }
      if (isAuthOrNetworkFatalError(msg)) {
        lastErrorMessage = /fetch failed|ENOTFOUND|ECONNREFUSED|ETIMEDOUT|NETWORK/i.test(msg)
          ? "Tidak bisa menghubungi server Gemini API (cek koneksi internet). Mode Cepat lokal siap dipakai."
          : "API Key Gemini tidak valid atau ditolak. Periksa GEMINI_API_KEY di server.";
        break;
      }
    }
  }

  const body: ApiStatusResponse = {
    configured: true,
    reachable: false,
    status: quotaHit ? "quota_exceeded" : "unavailable",
    model: displayModel,
    message: lastErrorMessage.slice(0, 200),
    checkedAt: new Date().toISOString(),
  };

  return NextResponse.json(body, {
    status: 200,
    headers: { "Cache-Control": "no-store" },
  });
}
