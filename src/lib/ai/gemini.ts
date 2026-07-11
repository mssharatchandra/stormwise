import "server-only";
import { GoogleGenAI } from "@google/genai";
import type { z } from "zod";
import { AppError } from "@/lib/errors";

/**
 * Server-only Gemini client. The key never reaches the browser; routes that
 * need it return a clear 503 when unconfigured instead of pretending.
 *
 * Model is env-configurable so the deploy can track Google's latest flash
 * model without a code change.
 */

const MODEL = process.env.GEMINI_MODEL ?? "gemini-3.5-flash";

export function isGeminiConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY);
}

let cachedClient: GoogleGenAI | null = null;
function client(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY is not set");
  cachedClient ??= new GoogleGenAI({ apiKey });
  return cachedClient;
}

export class ModelOutputError extends AppError {
  constructor(message: string) {
    super(message, 502, "MODEL_OUTPUT_INVALID");
    this.name = "ModelOutputError";
  }
}

/** Strip markdown fences if the model wraps its JSON despite instructions. */
function extractJson(text: string): string {
  const fenced = /```(?:json)?\s*([\s\S]*?)```/.exec(text);
  return (fenced?.[1] ?? text).trim();
}

/**
 * Ask Gemini for JSON matching `schema`. Validates with Zod; retries once
 * with the validation error appended so the model can self-correct.
 */
export async function generateJson<T>(
  prompt: string,
  schema: z.ZodType<T>,
  { temperature = 0.4 }: { temperature?: number } = {}
): Promise<T> {
  let lastError = "";
  for (let attempt = 0; attempt < 2; attempt++) {
    const fullPrompt =
      attempt === 0
        ? prompt
        : `${prompt}\n\nYour previous response failed validation: ${lastError}\nReturn corrected JSON only.`;
    const response = await client().models.generateContent({
      model: MODEL,
      contents: fullPrompt,
      config: { temperature, responseMimeType: "application/json" },
    });
    const text = response.text ?? "";
    try {
      const parsed = schema.safeParse(JSON.parse(extractJson(text)));
      if (parsed.success) return parsed.data;
      lastError = parsed.error.message.slice(0, 500);
    } catch (err) {
      lastError = err instanceof Error ? err.message.slice(0, 500) : "invalid JSON";
    }
  }
  throw new ModelOutputError(`Gemini returned invalid JSON after retry: ${lastError}`);
}
