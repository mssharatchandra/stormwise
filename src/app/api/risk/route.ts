import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getLocationRisk } from "@/lib/services/risk";
import { badRequest, withApiErrors } from "@/lib/api/response";

const QuerySchema = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
});

/** GET /api/risk?lat=..&lng=.. → live weather + terrain + flood + risk. */
export async function GET(req: NextRequest): Promise<NextResponse> {
  const parsed = QuerySchema.safeParse(Object.fromEntries(req.nextUrl.searchParams));
  if (!parsed.success) {
    return badRequest("lat and lng are required numbers");
  }
  return withApiErrors(async () => {
    const result = await getLocationRisk(parsed.data);
    return NextResponse.json(result);
  });
}
