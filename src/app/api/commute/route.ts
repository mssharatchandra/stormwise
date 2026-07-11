import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCommuteRisk } from "@/lib/services/risk";
import { UpstreamError } from "@/lib/data/http";

const QuerySchema = z.object({
  fromLat: z.coerce.number().min(-90).max(90),
  fromLng: z.coerce.number().min(-180).max(180),
  toLat: z.coerce.number().min(-90).max(90),
  toLng: z.coerce.number().min(-180).max(180),
});

/** GET /api/commute?fromLat=..&fromLng=..&toLat=..&toLng=.. → route risk twin. */
export async function GET(req: NextRequest): Promise<NextResponse> {
  const parsed = QuerySchema.safeParse(Object.fromEntries(req.nextUrl.searchParams));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "fromLat/fromLng/toLat/toLng are required numbers" },
      { status: 400 }
    );
  }
  const { fromLat, fromLng, toLat, toLng } = parsed.data;
  try {
    const result = await getCommuteRisk(
      { lat: fromLat, lng: fromLng },
      { lat: toLat, lng: toLng }
    );
    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof UpstreamError) {
      return NextResponse.json({ error: err.message }, { status: 502 });
    }
    throw err;
  }
}
