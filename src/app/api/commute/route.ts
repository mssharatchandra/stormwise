import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCommuteRisk } from "@/lib/services/risk";
import { badRequest, withApiErrors } from "@/lib/api/response";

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
    return badRequest("fromLat/fromLng/toLat/toLng are required numbers");
  }
  const { fromLat, fromLng, toLat, toLng } = parsed.data;
  return withApiErrors(async () => {
    const result = await getCommuteRisk(
      { lat: fromLat, lng: fromLng },
      { lat: toLat, lng: toLng }
    );
    return NextResponse.json(result);
  });
}
