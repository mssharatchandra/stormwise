import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { geocode } from "@/lib/data/geocode";
import { badRequest, withApiErrors } from "@/lib/api/response";

const QuerySchema = z.object({ q: z.string().min(2).max(120) });

/** GET /api/geocode?q=... → address candidates within the active city. */
export async function GET(req: NextRequest): Promise<NextResponse> {
  const parsed = QuerySchema.safeParse(Object.fromEntries(req.nextUrl.searchParams));
  if (!parsed.success) {
    return badRequest("q must be 2–120 characters");
  }
  return withApiErrors(async () => {
    const results = await geocode(parsed.data.q);
    return NextResponse.json({ results });
  });
}
