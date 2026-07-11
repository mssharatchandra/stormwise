import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getLocationRisk } from "@/lib/services/risk";
import { UpstreamError } from "@/lib/data/http";

const QuerySchema = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
});

/** GET /api/risk?lat=..&lng=.. → live weather + terrain + flood + risk. */
export async function GET(req: NextRequest): Promise<NextResponse> {
  const parsed = QuerySchema.safeParse(Object.fromEntries(req.nextUrl.searchParams));
  if (!parsed.success) {
    return NextResponse.json({ error: "lat and lng are required numbers" }, { status: 400 });
  }
  try {
    const result = await getLocationRisk(parsed.data);
    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof UpstreamError) {
      return NextResponse.json({ error: err.message }, { status: 502 });
    }
    throw err;
  }
}
