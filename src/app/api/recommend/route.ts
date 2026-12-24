import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI, Type } from "@google/genai";
import {
  VALID_CYCLE_PHASES,
  VALID_SYMPTOMS,
  getPhaseLabel,
  getSymptomLabel,
} from "@/lib/constants";
import { generateLocalRecommendations } from "@/lib/nutritionRules";
import { checkRateLimit } from "@/lib/rateLimit";
import type {
  CheckInInput,
  CyclePhase,
  FoodRecommendation,
  RecommendResponse,
  SymptomId,
} from "@/types/nourish";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const GEMINI_TIMEOUT_MS = 15000;
const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "anonymous-local";
}

function validateAndSanitizePayload(body: unknown): CheckInInput | null {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return null;
  }

  const record = body as Record<string, unknown>;

  // Validasi cyclePhase
  const rawPhase = record.cyclePhase;
  if (
    typeof rawPhase !== "string" ||
    !VALID_CYCLE_PHASES.includes(rawPhase as CyclePhase)
  ) {
    return null;
  }
  const cyclePhase = rawPhase as CyclePhase;

  // Validasi cycleDay (opsional 1-45)
  let cycleDay: number | null = null;
  if (record.cycleDay !== undefined && record.cycleDay !== null && record.cycleDay !== "") {
    const parsedDay = Number(record.cycleDay);
    if (!Number.isInteger(parsedDay) || parsedDay < 1 || parsedDay > 45) {
      return null;
    }
    cycleDay = parsedDay;
  }

  // Validasi symptoms (array string valid, maks 8)
  if (record.symptoms !== undefined && !Array.isArray(record.symptoms)) {
    return null;
  }
  const rawSymptoms = Array.isArray(record.symptoms) ? record.symptoms : [];
  const symptoms: SymptomId[] = [];
  for (const item of rawSymptoms) {
    if (
      typeof item === "string" &&
      VALID_SYMPTOMS.includes(item as SymptomId) &&
      !symptoms.includes(item as SymptomId)
    ) {
      symptoms.push(item as SymptomId);
    }
  }

  // Validasi customInput
  if (record.customInput !== undefined && typeof record.customInput !== "string") {
    return null;
  }
  const customInput = (typeof record.customInput === "string" ? record.customInput : "")
    .trim()
    .slice(0, 400);

  // Validasi allergies
  if (record.allergies !== undefined && !Array.isArray(record.allergies)) {
    return null;
  }
  const allergies: string[] = [];
  if (Array.isArray(record.allergies)) {
    for (const item of record.allergies.slice(0, 15)) {
      if (typeof item === "string") {
        const clean = item.trim().slice(0, 40);
        if (clean && !allergies.includes(clean)) {
          allergies.push(clean);
        }
      }
    }
  }

  // Validasi locationText
  if (record.locationText !== undefined && typeof record.locationText !== "string") {
    return null;
  }
  const locationText = (typeof record.locationText === "string" ? record.locationText : "")
    .trim()
    .slice(0, 100);

  // Validasi coordinates (opsional)
  let coordinates: { lat: number; lng: number } | null = null;
  if (record.coordinates && typeof record.coordinates === "object") {
    const c = record.coordinates as Record<string, unknown>;
    if (
      typeof c.lat === "number" &&
      typeof c.lng === "number" &&
      Number.isFinite(c.lat) &&
      Number.isFinite(c.lng) &&
      c.lat >= -90 &&
      c.lat <= 90 &&
      c.lng >= -180 &&
      c.lng <= 180
    ) {
      coordinates = { lat: c.lat, lng: c.lng };
    }
  }

  return {
    cyclePhase,
    cycleDay,
    symptoms,
    customInput,
    allergies,
    locationText,
    coordinates,
  };
}

interface RawGeminiPayload {
  empathyNote?: unknown;
  focusNutrients?: unknown;
  recommendations?: unknown;
}

function parseAndValidateGeminiResponse(rawText: string): RecommendResponse | null {
  try {
    const parsed = JSON.parse(rawText) as RawGeminiPayload;
    if (!parsed || typeof parsed !== "object") return null;

    if (!Array.isArray(parsed.recommendations) || parsed.recommendations.length !== 3) {
      return null;
    }

    const validRecs: FoodRecommendation[] = [];
    for (const item of parsed.recommendations) {
      if (!item || typeof item !== "object") return null;
      const r = item as Record<string, unknown>;
      const name = typeof r.name === "string" ? r.name.trim() : "";
      const reason = typeof r.reason === "string" ? r.reason.trim() : "";
      const nutritionHighlight =
        typeof r.nutritionHighlight === "string" ? r.nutritionHighlight.trim() : "";
      const servingTip = typeof r.servingTip === "string" ? r.servingTip.trim() : "";
      const mapsQuery = typeof r.mapsQuery === "string" ? r.mapsQuery.trim() : "";

      if (!name || !reason || !nutritionHighlight || !servingTip || !mapsQuery) {
        return null;
      }

      validRecs.push({
        name: name.slice(0, 80),
        reason: reason.slice(0, 240),
        nutritionHighlight: nutritionHighlight.slice(0, 80),
        servingTip: servingTip.slice(0, 200),
        mapsQuery: mapsQuery.slice(0, 60),
      });
    }

    if (validRecs.length !== 3) return null;

    const empathyNote =
      typeof parsed.empathyNote === "string" && parsed.empathyNote.trim().length > 0
        ? parsed.empathyNote.trim().slice(0, 260)
        : "Ini 3 pilihan makanan yang nyaman dan sesuai dengan kondisimu hari ini.";

    const focusNutrients = Array.isArray(parsed.focusNutrients)
      ? parsed.focusNutrients
          .filter((n): n is string => typeof n === "string" && n.trim().length > 0)
          .map((n) => n.trim().slice(0, 40))
          .slice(0, 3)
      : ["Nutrisi Seimbang", "Hidrasi Hangat"];

    return {
      source: "ai",
      fallbackReason: null,
      empathyNote,
      focusNutrients: focusNutrients.length > 0 ? focusNutrients : ["Nutrisi Seimbang"],
      recommendations: validRecs as [
        FoodRecommendation,
        FoodRecommendation,
        FoodRecommendation,
      ],
    };
  } catch {
    return null;
  }
}

async function callGeminiModel(
  ai: GoogleGenAI,
  model: string,
  userPrompt: string,
  systemInstruction: string
): Promise<RecommendResponse | null> {
  const requestPromise = ai.models.generateContent({
    model,
    contents: userPrompt,
    config: {
      systemInstruction,
      temperature: 0.7,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        required: ["empathyNote", "focusNutrients", "recommendations"],
        properties: {
          empathyNote: {
            type: Type.STRING,
            description:
              "1-2 kalimat hangat dan empatik berbahasa Indonesia yang merangkum kebutuhan tubuh pengguna hari ini.",
          },
          focusNutrients: {
            type: Type.ARRAY,
            description:
              "2-3 nama nutrisi atau fokus utama (mis. Zat Besi, Magnesium, Kuah Hangat).",
            items: { type: Type.STRING },
          },
          recommendations: {
            type: Type.ARRAY,
            description: "Tepat 3 rekomendasi makanan yang beragam dan mudah ditemukan.",
            items: {
              type: Type.OBJECT,
              required: [
                "name",
                "reason",
                "nutritionHighlight",
                "servingTip",
                "mapsQuery",
              ],
              properties: {
                name: {
                  type: Type.STRING,
                  description: "Nama menu makanan yang realistis dan mudah dicari.",
                },
                reason: {
                  type: Type.STRING,
                  description:
                    "Alasan empatik dan singkat (1-2 kalimat) kenapa menu ini cocok dengan kondisi user.",
                },
                nutritionHighlight: {
                  type: Type.STRING,
                  description:
                    "1-2 nutrisi kunci yang membantu (contoh: Zat Besi & Magnesium).",
                },
                servingTip: {
                  type: Type.STRING,
                  description:
                    "Saran penyajian atau pendamping praktis (contoh: pilih kuah bening, kurangi sambal).",
                },
                mapsQuery: {
                  type: Type.STRING,
                  description:
                    "Kata kunci bersih 2-4 kata untuk pencarian Google Maps (contoh: soto ayam).",
                },
              },
            },
          },
        },
      },
    },
  });

  const timeoutPromise = new Promise<null>((resolve) => {
    setTimeout(() => resolve(null), GEMINI_TIMEOUT_MS);
  });

  const response = await Promise.race([requestPromise, timeoutPromise]);
  if (!response || typeof response.text !== "string") {
    return null;
  }

  return parseAndValidateGeminiResponse(response.text);
}

async function fetchGeminiRecommendations(
  input: CheckInInput,
  apiKey: string
): Promise<RecommendResponse | null> {
  const ai = new GoogleGenAI({ apiKey });
  const configuredModel = process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;

  const phaseText =
    input.cyclePhase === "lewati"
      ? "Tidak memilih fase siklus"
      : `${getPhaseLabel(input.cyclePhase)}${input.cycleDay ? ` (Hari ke-${input.cycleDay})` : ""}`;

  const symptomsText =
    input.symptoms.length > 0
      ? input.symptoms.map((s) => getSymptomLabel(s)).join(", ")
      : "Tidak ada gejala spesifik yang dipilih";

  const allergiesText =
    input.allergies.length > 0
      ? input.allergies.join(", ")
      : "Tidak ada alergi/pantangan tersimpan";

  const userPrompt = [
    `Kondisi pengguna saat ini:`,
    `- Fase siklus menstruasi: ${phaseText}`,
    `- Mood & gejala fisik: ${symptomsText}`,
    `- Alergi / pantangan (WAJIB DIHINDARI): ${allergiesText}`,
    `- Catatan tambahan pengguna: ${input.customInput || "Tidak ada catatan tambahan"}`,
    `- Lokasi/Area pengguna: ${input.locationText || "Indonesia (Jabodetabek / perkotaan)"}`,
    ``,
    `Berikan TEPAT 3 rekomendasi makanan realistis yang mudah ditemukan di sekitar Jabodetabek / kota Indonesia (boleh variasi menu lokal Indonesia, Jepang/Korea/Asia seperti udon/ramen/sundubu/congee/salmon teriyaki, maupun menu cafe/western sehat seperti oatmeal/cream soup/salad/pasta — sesuaikan dengan budget, cuaca, selera, dan pantangan pengguna).`,
  ].join("\n");

  const systemInstruction = [
    "Kamu adalah asisten pendamping nutrisi harian yang hangat, empatik, dan praktis berbahasa Indonesia untuk aplikasi NourishFlow.",
    "Aturan wajib:",
    "1. Gunakan bahasa Indonesia yang natural, lembut, hangat, dan tidak menghakimi.",
    "2. Rekomendasi bersifat edukatif untuk kenyamanan harian, JANGAN pernah memberi diagnosis medis atau menyarankan obat/suplemen dosis klinis.",
    "3. Hormati secara KETAT seluruh alergi, pantangan, preferensi tidak pedas, diet vegetarian, atau batasan budget dari pengguna.",
    "4. Berikan TEPAT 3 menu makanan berbeda yang realistis dan mudah dicari di Google Maps di Indonesia.",
    "5. Field `mapsQuery` harus singkat, bersih, dan optimal untuk pencarian Google Maps (contoh: 'soto ayam', 'udon jepang', 'bubur kacang hijau', 'pumpkin soup cafe'). Jangan sertakan kata 'terdekat' atau nama kota di dalam `mapsQuery`.",
    "6. Kembalikan hanya JSON valid sesuai skema yang ditentukan.",
  ].join("\n");

  try {
    const primary = await callGeminiModel(
      ai,
      configuredModel,
      userPrompt,
      systemInstruction
    );
    if (primary) return primary;
  } catch (err) {
    // Jika model yang dikonfigurasi deprecated/404, coba otomatis ke model default terbaru
    if (configuredModel !== DEFAULT_GEMINI_MODEL) {
      return await callGeminiModel(
        ai,
        DEFAULT_GEMINI_MODEL,
        userPrompt,
        systemInstruction
      );
    }
    throw err;
  }

  return null;
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Format permintaan tidak valid." },
      { status: 400 }
    );
  }

  const validatedInput = validateAndSanitizePayload(body);
  if (!validatedInput) {
    return NextResponse.json(
      { error: "Data check-in tidak valid. Periksa pilihan fase, hari, atau gejala." },
      { status: 400 }
    );
  }

  // Cek rate limit ringan di sisi server (fallback lokal agar UX tidak putus)
  const clientIp = getClientIp(request);
  const rate = checkRateLimit(clientIp);
  if (!rate.allowed) {
    const fallback = generateLocalRecommendations(validatedInput, "rate_limited");
    return NextResponse.json(fallback, {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
        "X-RateLimit-Remaining": "0",
      },
    });
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    const fallback = generateLocalRecommendations(validatedInput, "no_api_key");
    return NextResponse.json(fallback, {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
        "X-RateLimit-Remaining": String(rate.remaining),
      },
    });
  }

  try {
    const aiResult = await fetchGeminiRecommendations(validatedInput, apiKey);
    if (aiResult) {
      return NextResponse.json(aiResult, {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
          "X-RateLimit-Remaining": String(rate.remaining),
        },
      });
    }
  } catch (err) {
    // Log minimal di server tanpa membocorkan API key atau mengganggu user
    console.warn(
      "[NourishFlow] Gemini API fallback aktif:",
      err instanceof Error ? err.message : "unknown error"
    );
  }

  const fallback = generateLocalRecommendations(validatedInput, "ai_unavailable");
  return NextResponse.json(fallback, {
    status: 200,
    headers: {
      "Cache-Control": "no-store",
      "X-RateLimit-Remaining": String(rate.remaining),
    },
  });
}
