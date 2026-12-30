import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import type { ApiStatusResponse } from "@/types/nourish";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DEFAULT_GEMINI_MODEL = "gemini-2.5-flash";
const FALLBACK_MODELS = ["gemini-2.5-flash", "gemini-2.5-flash-lite", "gemini-2.0-flash"];
const PROBE_TIMEOUT_MS = 7000;

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T | null> {
  return Promise.race([
    promise,
    new Promise<null>((resolve) => {
      setTimeout(() => resolve(null), ms);
    }),
  ]);
}

function getCandidateModels(): string[] {
  const configured = process.env.GEMINI_MODEL?.trim();
  const list = configured ? [configured, ...FALLBACK_MODELS] : [DEFAULT_GEMINI_MODEL, ...FALLBACK_MODELS];
  return Array.from(new Set(list));
}

export async function GET(request: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const configuredModel = process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;
  const shouldProbe = request.nextUrl.searchParams.get("probe") === "1";
  const checkedAt = new Date().toISOString();

  if (!apiKey) {
    const body: ApiStatusResponse = {
      configured: false,
      reachable: false,
      status: "no_api_key",
      model: configuredModel,
      message: "GEMINI_API_KEY belum diatur di server. Aplikasi berjalan di Mode Cepat (Offline).",
      checkedAt,
    };
    return NextResponse.json(body, {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    });
  }

  // Tanpa probe, cukup konfirmasi konfigurasi + server responsif
  if (!shouldProbe) {
    const body: ApiStatusResponse = {
      configured: true,
      reachable: true,
      status: "ready",
      model: configuredModel,
      message: "Gemini API terkonfigurasi dan siap menerima prompt.",
      checkedAt,
    };
    return NextResponse.json(body, {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    });
  }

  // Dengan ?probe=1, lakukan cek ringan (zero token cost) via models.get
  const ai = new GoogleGenAI({ apiKey });
  const candidates = getCandidateModels();

  let lastErrorMessage = "Tidak dapat menjangkau server Gemini API saat ini.";

  for (const modelName of candidates) {
    try {
      const modelInfo = await withTimeout(
        ai.models.get({ model: modelName }),
        PROBE_TIMEOUT_MS
      );
      if (modelInfo) {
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
      lastErrorMessage = "Koneksi ke Gemini API timeout. Coba tekan refresh lagi.";
      break;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      lastErrorMessage = msg;
      // Jika error jaringan, jangan coba model lain
      if (/fetch failed|ENOTFOUND|ECONNREFUSED|ETIMEDOUT|NETWORK/i.test(msg)) {
        lastErrorMessage =
          "Tidak bisa menghubungi server Gemini API (cek koneksi internet). Mode Cepat lokal siap dipakai.";
        break;
      }
      // Jika key invalid / unauthorized / quota, jangan coba model lain
      if (/401|403|API_KEY|INVALID|PERMISSION|QUOTA|429/i.test(msg)) {
        lastErrorMessage = /429|QUOTA/i.test(msg)
          ? "Kuota Gemini API sedang penuh. Coba lagi sebentar lagi atau pakai Mode Cepat."
          : "API Key Gemini tidak valid atau ditolak. Periksa GEMINI_API_KEY di server.";
        break;
      }
      // Jika 404 model tidak ditemukan, lanjut cek fallback model berikutnya
    }
  }

  const body: ApiStatusResponse = {
    configured: true,
    reachable: false,
    status: "unavailable",
    model: configuredModel,
    message: lastErrorMessage.slice(0, 180),
    checkedAt: new Date().toISOString(),
  };

  return NextResponse.json(body, {
    status: 200,
    headers: { "Cache-Control": "no-store" },
  });
}
