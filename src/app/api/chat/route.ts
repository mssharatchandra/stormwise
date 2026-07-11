import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { ProfileSchema } from "@/lib/types";
import { getLocationRisk } from "@/lib/services/risk";
import { buildChatPrompt } from "@/lib/ai/prompts";
import { ChatReplySchema } from "@/lib/ai/schemas";
import { generateJson, isGeminiConfigured, ModelOutputError } from "@/lib/ai/gemini";
import { UpstreamError } from "@/lib/data/http";

const BodySchema = z.object({
  profile: ProfileSchema,
  history: z
    .array(z.object({ role: z.enum(["user", "assistant"]), text: z.string().max(2000) }))
    .max(20),
  question: z.string().min(1).max(1000),
});

/** POST /api/chat { profile, history, question } → grounded Mitra reply. */
export async function POST(req: NextRequest): Promise<NextResponse> {
  if (!isGeminiConfigured()) {
    return NextResponse.json(
      { error: "AI is not configured. Set GEMINI_API_KEY to enable chat." },
      { status: 503 }
    );
  }
  const body: unknown = await req.json().catch(() => null);
  const parsed = BodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid chat request" }, { status: 400 });
  }
  const { profile, history, question } = parsed.data;
  try {
    const risk = await getLocationRisk(profile.home);
    const { reply } = await generateJson(
      buildChatPrompt(profile, risk, history, question),
      ChatReplySchema,
      { temperature: 0.6 }
    );
    return NextResponse.json({ reply });
  } catch (err) {
    if (err instanceof UpstreamError || err instanceof ModelOutputError) {
      return NextResponse.json({ error: err.message }, { status: 502 });
    }
    throw err;
  }
}
