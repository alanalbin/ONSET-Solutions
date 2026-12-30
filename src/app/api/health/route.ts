import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "OnSet Solutions API",
    timestamp: new Date().toISOString(),
  });
}
