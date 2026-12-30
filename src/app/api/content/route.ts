import { NextResponse } from "next/server";
import { getSiteContent, updateSiteContent } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { contentUpdateSchema } from "@/lib/validation";
import { isSafeUrl } from "@/lib/utils";

export async function GET() {
  const content = await getSiteContent();
  return NextResponse.json({ content });
}

export async function PATCH(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = contentUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid content update" },
        { status: 400 }
      );
    }
    if (parsed.data.mapEmbedUrl && !isSafeUrl(parsed.data.mapEmbedUrl)) {
      return NextResponse.json({ error: "Invalid map embed URL" }, { status: 400 });
    }

    const content = await updateSiteContent(parsed.data);
    return NextResponse.json({ ok: true, content });
  } catch {
    return NextResponse.json({ error: "Unable to update website content" }, { status: 500 });
  }
}
