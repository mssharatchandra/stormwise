import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { ProfileSchema } from "@/lib/types";
import { getLocationRisk } from "@/lib/services/risk";
import { buildChatPrompt } from "@/lib/ai/prompts";
import { ChatReplySchema } from "@/lib/ai/schemas";
import { generateJson, isGeminiConfigured } from "@/lib/ai/gemini";
import { badRequest, withApiErrors } from "@/lib/api/response";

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
    return badRequest("invalid chat request");
  }
  const { profile, history, question } = parsed.data;
  return withApiErrors(async () => {
    const risk = await getLocationRisk(profile.home);
    const { reply } = await generateJson(
      buildChatPrompt(profile, risk, history, question),
      ChatReplySchema,
      { temperature: 0.6 }
    );
    return NextResponse.json({ reply });
  });
}
