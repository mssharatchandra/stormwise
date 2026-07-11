import "server-only";
import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getFirestore, type Firestore } from "firebase-admin/firestore";
import { getMessaging } from "firebase-admin/messaging";
import { getAuth, type Auth } from "firebase-admin/auth";
import { z } from "zod";
import { LatLngSchema, LocaleSchema, ProfileSchema, RiskLevelSchema } from "@/lib/types";
import type { LatLng, Locale, Profile, RiskLevel } from "@/lib/types";

/**
 * Server-side Firebase: Firestore stores push subscriptions; Messaging
 * sends the alerts. Configured via FIREBASE_SERVICE_ACCOUNT (the JSON key
 * of a service account, as a single-line string). Everything degrades to a
 * clear 503 when unconfigured.
 */

const ServiceAccountSchema = z.object({
  project_id: z.string(),
  client_email: z.string(),
  private_key: z.string(),
});

export function isFirebaseAdminConfigured(): boolean {
  return Boolean(process.env.FIREBASE_SERVICE_ACCOUNT);
}

let cachedApp: App | null = null;
function adminApp(): App {
  if (cachedApp) return cachedApp;
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw) throw new Error("FIREBASE_SERVICE_ACCOUNT is not set");
  const parsed = ServiceAccountSchema.parse(JSON.parse(raw));
  cachedApp =
    getApps()[0] ??
    initializeApp({
      credential: cert({
        projectId: parsed.project_id,
        clientEmail: parsed.client_email,
        // Vercel env vars flatten newlines; restore them for the PEM key.
        privateKey: parsed.private_key.replace(/\\n/g, "\n"),
      }),
    });
  return cachedApp;
}

export function adminAuth(): Auth {
  return getAuth(adminApp());
}

function db(): Firestore {
  return getFirestore(adminApp());
}

export const SubscriptionSchema = z.object({
  uid: z.string().min(1),
  token: z.string().min(10),
  home: LatLngSchema,
  locale: LocaleSchema,
  createdAt: z.string(),
  lastAlertLevel: RiskLevelSchema,
  lastAlertAt: z.string().nullable(),
});
export type Subscription = z.infer<typeof SubscriptionSchema>;

const COLLECTION = "subscriptions";

export async function saveSubscription(
  uid: string,
  token: string,
  home: LatLng,
  locale: Locale
): Promise<void> {
  const sub: Subscription = {
    uid,
    token,
    home,
    locale,
    createdAt: new Date().toISOString(),
    lastAlertLevel: "low",
    lastAlertAt: null,
  };
  await db().collection(COLLECTION).doc(token).set(sub, { merge: true });
}

export async function readProfile(uid: string): Promise<Profile | null> {
  const snapshot = await db().collection("users").doc(uid).collection("private").doc("profile").get();
  if (!snapshot.exists) return null;
  const parsed = ProfileSchema.safeParse(snapshot.data());
  return parsed.success ? parsed.data : null;
}

export async function writeProfile(uid: string, profile: Profile): Promise<void> {
  await db()
    .collection("users")
    .doc(uid)
    .collection("private")
    .doc("profile")
    .set(ProfileSchema.parse(profile));
}

export async function listSubscriptions(): Promise<Subscription[]> {
  const snapshot = await db().collection(COLLECTION).get();
  return snapshot.docs
    .map((d) => SubscriptionSchema.safeParse(d.data()))
    .filter((r): r is { success: true; data: Subscription } => r.success)
    .map((r) => r.data);
}

export async function markAlerted(token: string, level: RiskLevel): Promise<void> {
  await db()
    .collection(COLLECTION)
    .doc(token)
    .set({ lastAlertLevel: level, lastAlertAt: new Date().toISOString() }, { merge: true });
}

export async function removeSubscription(token: string): Promise<void> {
  await db().collection(COLLECTION).doc(token).delete();
}

/** Send one push. Returns false when the token is dead (caller prunes it). */
export async function sendPush(
  token: string,
  title: string,
  bodyText: string
): Promise<boolean> {
  try {
    await getMessaging(adminApp()).send({
      token,
      notification: { title, body: bodyText },
      webpush: { fcmOptions: { link: "/" } },
    });
    return true;
  } catch (err) {
    const code = (err as { code?: string }).code ?? "";
    if (code.includes("registration-token-not-registered")) return false;
    throw err;
  }
}
