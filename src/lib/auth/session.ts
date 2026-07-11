import "server-only";

import { cookies } from "next/headers";
import { adminAuth, isFirebaseAdminConfigured } from "@/lib/firebase/admin";
import type { AuthUser } from "@/lib/auth/types";

export const SESSION_COOKIE = "stormwise_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 5;

function toAuthUser(token: {
  uid: string;
  email?: string;
  name?: string;
  picture?: string;
}): AuthUser {
  return {
    uid: token.uid,
    email: token.email ?? null,
    name: token.name ?? null,
    picture: token.picture ?? null,
  };
}

export async function getCurrentUser(checkRevoked = false): Promise<AuthUser | null> {
  const value = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!value || !isFirebaseAdminConfigured()) return null;
  try {
    return toAuthUser(await adminAuth().verifySessionCookie(value, checkRevoked));
  } catch {
    return null;
  }
}

export async function requireCurrentUser(): Promise<AuthUser> {
  const user = await getCurrentUser();
  if (!user) throw new Error("UNAUTHENTICATED");
  return user;
}
