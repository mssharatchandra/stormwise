import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { LatLngSchema, LocaleSchema } from "@/lib/types";
import { isFirebaseAdminConfigured, saveSubscription } from "@/lib/firebase/admin";
import { getCurrentUser } from "@/lib/auth/session";

const BodySchema = z.object({
  token: z.string().min(10).max(4096),
  home: LatLngSchema,
  locale: LocaleSchema,
});

/** POST /api/notify/subscribe { token, home, locale } → register for alerts. */
export async function POST(req: NextRequest): Promise<NextResponse> {
  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json(
      { error: "Notifications are not configured. Set FIREBASE_SERVICE_ACCOUNT." },
      { status: 503 }
    );
  }
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in before enabling alerts." }, { status: 401 });
  }
  const body: unknown = await req.json().catch(() => null);
  const parsed = BodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid subscription" }, { status: 400 });
  }
  const { token, home, locale } = parsed.data;
  await saveSubscription(user.uid, token, home, locale);
  return NextResponse.json({ ok: true });
}
