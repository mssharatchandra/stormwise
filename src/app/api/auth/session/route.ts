import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { adminAuth, isFirebaseAdminConfigured } from "@/lib/firebase/admin";
import {
  getCurrentUser,
  SESSION_COOKIE,
  SESSION_MAX_AGE_SECONDS,
} from "@/lib/auth/session";
import { isRecentSignIn, isSameOrigin } from "@/lib/auth/security";

const LoginSchema = z.object({ idToken: z.string().min(100).max(8192) });

function sameOrigin(req: NextRequest): boolean {
  const expectedHost = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  return isSameOrigin(req.headers.get("origin"), expectedHost);
}

export async function GET(): Promise<NextResponse> {
  return NextResponse.json({ user: await getCurrentUser() });
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json({ error: "Authentication is not configured" }, { status: 503 });
  }
  if (!sameOrigin(req) || !req.headers.get("content-type")?.includes("application/json")) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }

  const parsed = LoginSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid ID token" }, { status: 400 });
  }

  try {
    const decoded = await adminAuth().verifyIdToken(parsed.data.idToken);
    const nowSeconds = Math.floor(Date.now() / 1000);
    if (!isRecentSignIn(decoded.auth_time, nowSeconds)) {
      return NextResponse.json({ error: "Recent sign-in required" }, { status: 401 });
    }

    const sessionCookie = await adminAuth().createSessionCookie(parsed.data.idToken, {
      expiresIn: SESSION_MAX_AGE_SECONDS * 1000,
    });
    const response = NextResponse.json({ ok: true });
    response.cookies.set(SESSION_COOKIE, sessionCookie, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: SESSION_MAX_AGE_SECONDS,
      path: "/",
      priority: "high",
    });
    return response;
  } catch {
    return NextResponse.json({ error: "Authentication failed" }, { status: 401 });
  }
}

export async function DELETE(req: NextRequest): Promise<NextResponse> {
  if (!sameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 0,
    path: "/",
  });
  return response;
}
