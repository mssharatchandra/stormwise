import { NextRequest, NextResponse } from "next/server";
import { ProfileSchema } from "@/lib/types";
import { getCurrentUser } from "@/lib/auth/session";
import { readProfile, writeProfile } from "@/lib/firebase/admin";

export async function GET(): Promise<NextResponse> {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  return NextResponse.json({ profile: await readProfile(user.uid) });
}

export async function PUT(req: NextRequest): Promise<NextResponse> {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const parsed = ProfileSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalid profile" }, { status: 400 });
  await writeProfile(user.uid, parsed.data);
  return NextResponse.json({ ok: true });
}
