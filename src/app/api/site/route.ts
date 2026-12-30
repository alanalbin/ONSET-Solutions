import { NextResponse } from "next/server";
import { getPublicSiteData } from "@/lib/db";

export async function GET() {
  const data = await getPublicSiteData();
  return NextResponse.json(data);
}
