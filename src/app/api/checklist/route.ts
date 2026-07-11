import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { ProfileSchema } from "@/lib/types";
import { getLocationRisk } from "@/lib/services/risk";
import { buildChecklistPrompt } from "@/lib/ai/prompts";
import { EmergencyChecklistSchema } from "@/lib/ai/schemas";
import { generateJson, isGeminiConfigured, ModelOutputError } from "@/lib/ai/gemini";
import { UpstreamError } from "@/lib/data/http";

const BodySchema = z.object({ profile: ProfileSchema });

/** POST /api/checklist { profile } → household-specific emergency checklist. */
export async function POST(req: NextRequest): Promise<NextResponse> {
  if (!isGeminiConfigured()) {
    return NextResponse.json(
      { error: "AI is not configured. Set GEMINI_API_KEY to enable checklists." },
      { status: 503 }
    );
  }
  const body: unknown = await req.json().catch(() => null);
  const parsed = BodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid profile" }, { status: 400 });
  }
  try {
    const risk = await getLocationRisk(parsed.data.profile.home);
    const checklist = await generateJson(
      buildChecklistPrompt(parsed.data.profile, risk),
      EmergencyChecklistSchema
    );
    return NextResponse.json({ checklist });
  } catch (err) {
    if (err instanceof UpstreamError || err instanceof ModelOutputError) {
      return NextResponse.json({ error: err.message }, { status: 502 });
    }
    throw err;
  }
}
