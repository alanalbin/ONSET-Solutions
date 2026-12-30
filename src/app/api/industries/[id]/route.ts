import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { deleteIndustry, updateIndustry } from "@/lib/db";
import { industrySchema } from "@/lib/validation";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = industrySchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid industry update" },
        { status: 400 }
      );
    }

    const updated = await updateIndustry(id, parsed.data);
    if (!updated) {
      return NextResponse.json({ error: "Industry solution not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true, industry: updated });
  } catch {
    return NextResponse.json({ error: "Unable to update industry solution" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const deleted = await deleteIndustry(id);
  if (!deleted) {
    return NextResponse.json({ error: "Industry solution not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
