import { NextResponse } from "next/server";
import { createIndustry, listIndustries } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { industrySchema } from "@/lib/validation";

export async function GET() {
  const industries = await listIndustries();
  return NextResponse.json({ industries });
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = industrySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid industry fields" },
        { status: 400 }
      );
    }

    const industry = await createIndustry(parsed.data);
    return NextResponse.json({ ok: true, industry }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Unable to create industry solution" }, { status: 500 });
  }
}
