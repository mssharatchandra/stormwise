import { NextRequest, NextResponse } from "next/server";
import { getLocationRisk } from "@/lib/services/risk";
import {
  isFirebaseAdminConfigured,
  listSubscriptions,
  markAlerted,
  removeSubscription,
  sendPush,
} from "@/lib/firebase/admin";
import type { RiskLevel, Locale } from "@/lib/types";

/**
 * GET /api/alerts/check — the alert engine, invoked by Vercel Cron.
 *
 * For every subscriber: recompute live risk at their home location and push
 * a notification when risk *escalates* into high/severe (never repeat-spam
 * the same level). Subscribers at similar locations share one risk lookup
 * via the grid cache below.
 *
 * Protected by CRON_SECRET (Vercel sets `Authorization: Bearer <secret>`
 * on cron invocations when the env var is present).
 */

export const maxDuration = 60;

const rank: Record<RiskLevel, number> = { low: 0, moderate: 1, high: 2, severe: 3 };

const ALERT_TITLE: Record<Locale, Record<"high" | "severe", string>> = {
  en: { high: "⚠️ High flood risk near your home", severe: "🚨 SEVERE flood risk — act now" },
  kn: { high: "⚠️ ನಿಮ್ಮ ಮನೆಯ ಬಳಿ ಹೆಚ್ಚಿನ ಪ್ರವಾಹ ಅಪಾಯ", severe: "🚨 ತೀವ್ರ ಪ್ರವಾಹ ಅಪಾಯ — ಈಗಲೇ ಕ್ರಮ ಕೈಗೊಳ್ಳಿ" },
  hi: { high: "⚠️ आपके घर के पास बाढ़ का उच्च जोखिम", severe: "🚨 गंभीर बाढ़ जोखिम — तुरंत कदम उठाएं" },
};

function alertBody(locale: Locale, composite: number, next24hMm: number): string {
  const bodies: Record<Locale, string> = {
    en: `Risk score ${composite}/100. ${next24hMm}mm rain expected in the next 24h. Open Stormwise for your action plan.`,
    kn: `ಅಪಾಯ ಸ್ಕೋರ್ ${composite}/100. ಮುಂದಿನ 24 ಗಂಟೆಗಳಲ್ಲಿ ${next24hMm}mm ಮಳೆ ನಿರೀಕ್ಷೆ. ನಿಮ್ಮ ಕ್ರಿಯಾ ಯೋಜನೆಗೆ Stormwise ತೆರೆಯಿರಿ.`,
    hi: `जोखिम स्कोर ${composite}/100। अगले 24 घंटों में ${next24hMm}mm बारिश की संभावना। अपनी कार्य योजना के लिए Stormwise खोलें।`,
  };
  return bodies[locale];
}

export async function GET(req: NextRequest): Promise<NextResponse> {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json(
      { checked: 0, notified: 0, note: "FIREBASE_SERVICE_ACCOUNT not set" },
      { status: 200 }
    );
  }

  const subs = await listSubscriptions();
  // ~1km grid: neighbours share one live-risk computation per run.
  const riskCache = new Map<string, Awaited<ReturnType<typeof getLocationRisk>>>();
  let notified = 0;
  let pruned = 0;

  for (const sub of subs) {
    const key = `${sub.home.lat.toFixed(2)},${sub.home.lng.toFixed(2)}`;
    let risk = riskCache.get(key);
    if (!risk) {
      risk = await getLocationRisk(sub.home);
      riskCache.set(key, risk);
    }
    const level = risk.risk.level;
    const escalated = rank[level] > rank[sub.lastAlertLevel];

    if ((level === "high" || level === "severe") && escalated) {
      const delivered = await sendPush(
        sub.token,
        ALERT_TITLE[sub.locale][level],
        alertBody(sub.locale, risk.risk.composite, risk.weather.outlook.next24hMm)
      );
      if (delivered) {
        await markAlerted(sub.token, level);
        notified++;
      } else {
        await removeSubscription(sub.token);
        pruned++;
      }
    } else if (rank[level] < rank[sub.lastAlertLevel]) {
      // De-escalation resets the latch so the next escalation notifies again.
      await markAlerted(sub.token, level);
    }
  }

  return NextResponse.json({ checked: subs.length, notified, pruned, cells: riskCache.size });
}
