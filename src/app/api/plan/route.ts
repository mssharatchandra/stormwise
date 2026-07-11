import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { ProfileSchema } from "@/lib/types";
import { getCommuteRisk, getLocationRisk } from "@/lib/services/risk";
import { buildPlanPrompt } from "@/lib/ai/prompts";
import { PreparednessPlanSchema } from "@/lib/ai/schemas";
import { generateJson, isGeminiConfigured, ModelOutputError } from "@/lib/ai/gemini";
import { UpstreamError } from "@/lib/data/http";

const BodySchema = z.object({ profile: ProfileSchema });

/**
 * POST /api/plan { profile } → personalised 72h preparedness plan.
 * Live risk is always re-fetched server-side so the model is grounded in
 * data we computed, never in numbers the client claims.
 */
export async function POST(req: NextRequest): Promise<NextResponse> {
  if (!isGeminiConfigured()) {
    return NextResponse.json(
      { error: "AI is not configured. Set GEMINI_API_KEY to enable plan generation." },
      { status: 503 }
    );
  }
  const body: unknown = await req.json().catch(() => null);
  const parsed = BodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid profile" }, { status: 400 });
  }
  const { profile } = parsed.data;
  try {
    const [risk, commute] = await Promise.all([
      getLocationRisk(profile.home),
      profile.work ? getCommuteRisk(profile.home, profile.work) : Promise.resolve(null),
    ]);
    const plan = await generateJson(
      buildPlanPrompt(profile, risk, commute?.commute ?? null),
      PreparednessPlanSchema
    );
    return NextResponse.json({ plan, risk: risk.risk });
  } catch (err) {
    if (err instanceof UpstreamError) {
      return NextResponse.json({ error: err.message }, { status: 502 });
    }
    if (err instanceof ModelOutputError) {
      return NextResponse.json({ error: err.message }, { status: 502 });
    }
    throw err;
  }
}
