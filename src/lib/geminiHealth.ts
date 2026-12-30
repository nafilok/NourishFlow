/**
 * Pelacak status kesehatan & optimasi model Gemini API di sisi server:
 * - Menghindari request berulang ke model yang 404 (NotFound)
 * - Mengingat model yang terbukti berhasil agar request berikutnya langsung 1x tembak
 * - Menahan sementara model yang kena 429 (Too Many Requests) / 503 (Service Unavailable)
 * - Mengontrol fitur opsional Google Search Grounding via GEMINI_ENABLE_GROUNDING=true
 */

const modelCooldownUntil = new Map<string, number>();
const notFoundModels = new Set<string>();
let preferredWorkingModel: string | null = null;
let groundingCooldownUntil = 0;

export const DEFAULT_GEMINI_MODEL = "gemini-2.5-flash";
export const FALLBACK_GEMINI_MODELS = [
  "gemini-2.5-flash",
  "gemini-2.5-flash-lite",
];

export function isGroundingEnabledByEnv(): boolean {
  return process.env.GEMINI_ENABLE_GROUNDING?.trim().toLowerCase() === "true";
}

export function getCandidateModels(): string[] {
  const configured = process.env.GEMINI_MODEL?.trim();
  const ordered: string[] = [];

  if (preferredWorkingModel) {
    ordered.push(preferredWorkingModel);
  }
  if (configured) {
    ordered.push(configured);
  }
  for (const fb of FALLBACK_GEMINI_MODELS) {
    ordered.push(fb);
  }

  const unique = Array.from(new Set(ordered));
  const filtered = unique.filter((m) => !notFoundModels.has(m));
  return filtered.length > 0 ? filtered : FALLBACK_GEMINI_MODELS;
}

export function getActiveDisplayModel(): string {
  return (
    preferredWorkingModel ||
    process.env.GEMINI_MODEL?.trim() ||
    DEFAULT_GEMINI_MODEL
  );
}

export function isQuotaOrRateLimitError(message: string): boolean {
  return /\b429\b|RESOURCE_EXHAUSTED|TOO_MANY_REQUESTS|QUOTA|RATE[_ ]?LIMIT/i.test(
    message
  );
}

export function isTransientServerError(message: string): boolean {
  return /\b503\b|\b500\b|UNAVAILABLE|OVERLOADED|DEADLINE_EXCEEDED/i.test(message);
}

export function isNotFoundModelError(message: string): boolean {
  return /\b404\b|NOT_FOUND|not found|is not supported for generateContent/i.test(
    message
  );
}

export function isAuthOrNetworkFatalError(message: string): boolean {
  return /\b401\b|\b403\b|API_KEY_INVALID|INVALID_API_KEY|PERMISSION_DENIED|fetch failed|ENOTFOUND|ECONNREFUSED|ETIMEDOUT|NETWORK/i.test(
    message
  );
}

export function parseRetryAfterMs(message: string, defaultMs: number = 60000): number {
  const secMatch = message.match(/retry(?:Delay| in| after)[^0-9]*(\d+(?:\.\d+)?)\s*s/i);
  if (secMatch && secMatch[1]) {
    const secs = Math.ceil(Number(secMatch[1]));
    if (Number.isFinite(secs) && secs >= 5 && secs <= 300) {
      return secs * 1000;
    }
  }
  return defaultMs;
}

export function markModelWorking(model: string): void {
  preferredWorkingModel = model;
  modelCooldownUntil.delete(model);
  notFoundModels.delete(model);
}

export function markModelNotFound(model: string): void {
  notFoundModels.add(model);
  if (preferredWorkingModel === model) {
    preferredWorkingModel = null;
  }
}

export function markModelRateLimited(model: string, retryMs: number = 60000): void {
  modelCooldownUntil.set(model, Date.now() + retryMs);
}

export function getModelCooldownRemainingSec(model: string): number {
  const until = modelCooldownUntil.get(model) ?? 0;
  const remaining = until - Date.now();
  return remaining > 0 ? Math.ceil(remaining / 1000) : 0;
}

export function isModelAvailable(model: string): boolean {
  return !notFoundModels.has(model) && getModelCooldownRemainingSec(model) === 0;
}

export function markGroundingRateLimited(cooldownMs: number = 10 * 60 * 1000): void {
  groundingCooldownUntil = Date.now() + cooldownMs;
}

export function isGroundingAvailable(): boolean {
  return isGroundingEnabledByEnv() && Date.now() >= groundingCooldownUntil;
}

export function clearGeminiCooldowns(): void {
  modelCooldownUntil.clear();
  groundingCooldownUntil = 0;
}

export function getOverallCooldownSummary(): {
  anyAvailable: boolean;
  minRetrySec: number;
  groundingEnabled: boolean;
} {
  const models = getCandidateModels();
  let anyAvailable = false;
  let minRetrySec = Number.POSITIVE_INFINITY;

  for (const m of models) {
    const rem = getModelCooldownRemainingSec(m);
    if (rem === 0) {
      anyAvailable = true;
      minRetrySec = 0;
    } else if (rem < minRetrySec) {
      minRetrySec = rem;
    }
  }

  return {
    anyAvailable,
    minRetrySec: Number.isFinite(minRetrySec) ? minRetrySec : 0,
    groundingEnabled: isGroundingAvailable(),
  };
}
