"use client";

import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  inMemoryPersistence,
  setPersistence,
  signInWithPopup,
  signOut as firebaseSignOut,
} from "firebase/auth";
import { getMessaging, getToken, isSupported } from "firebase/messaging";

/**
 * Browser-side Firebase Cloud Messaging. All config values are public by
 * design (Firebase web config is not a secret); the ability to *send* lives
 * server-side behind the admin credential.
 */

export interface FirebaseWebConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  messagingSenderId: string;
  appId: string;
}

export function getFirebaseWebConfig(): FirebaseWebConfig | null {
  const cfg = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  };
  if (Object.values(cfg).some((v) => !v)) return null;
  return cfg as FirebaseWebConfig;
}

export function getFirebaseApp(config: FirebaseWebConfig): FirebaseApp {
  return getApps()[0] ?? initializeApp(config);
}

/**
 * Sign in with Google, exchange the short-lived ID token for an HttpOnly
 * server session, then remove browser-side Firebase persistence.
 */
export async function signInWithGoogle(): Promise<void> {
  const config = getFirebaseWebConfig();
  if (!config) throw new Error("Firebase web configuration is missing");

  const auth = getAuth(getFirebaseApp(config));
  await setPersistence(auth, inMemoryPersistence);
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });

  const credential = await signInWithPopup(auth, provider);
  try {
    const idToken = await credential.user.getIdToken(true);
    const response = await fetch("/api/auth/session", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ idToken }),
    });
    if (!response.ok) throw new Error("Could not establish a secure session");
  } finally {
    await firebaseSignOut(auth);
  }
}

/**
 * Ask for notification permission and return an FCM registration token,
 * or null when unsupported/denied/unconfigured.
 */
export async function enablePushNotifications(): Promise<string | null> {
  const config = getFirebaseWebConfig();
  const vapidKey = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY;
  if (!config || !vapidKey) return null;
  if (!(await isSupported())) return null;

  const permission = await Notification.requestPermission();
  if (permission !== "granted") return null;

  const registration = await navigator.serviceWorker.register("/firebase-messaging-sw.js");
  const messaging = getMessaging(getFirebaseApp(config));
  return getToken(messaging, { vapidKey, serviceWorkerRegistration: registration });
}
