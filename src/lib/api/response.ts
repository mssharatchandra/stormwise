import { NextResponse } from "next/server";
import { AppError } from "@/lib/errors";

export function badRequest(message: string): NextResponse {
  return NextResponse.json({ error: message, code: "INVALID_REQUEST" }, { status: 400 });
}

/** Convert only explicitly safe operational errors into public responses. */
export async function withApiErrors(
  operation: () => Promise<NextResponse>
): Promise<NextResponse> {
  try {
    return await operation();
  } catch (error) {
    if (error instanceof AppError) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: error.statusCode }
      );
    }
    throw error;
  }
}
