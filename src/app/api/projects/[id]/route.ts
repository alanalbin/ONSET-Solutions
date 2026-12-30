import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { deleteProject, updateProject } from "@/lib/db";
import { projectSchema } from "@/lib/validation";
import { isSafeUrl } from "@/lib/utils";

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
    const parsed = projectSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid project update" },
        { status: 400 }
      );
    }
    if (parsed.data.imageUrl && !isSafeUrl(parsed.data.imageUrl)) {
      return NextResponse.json({ error: "Invalid image URL" }, { status: 400 });
    }
    if (parsed.data.liveUrl && !isSafeUrl(parsed.data.liveUrl)) {
      return NextResponse.json({ error: "Invalid live URL" }, { status: 400 });
    }

    const updated = await updateProject(id, parsed.data);
    if (!updated) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true, project: updated });
  } catch {
    return NextResponse.json({ error: "Unable to update project" }, { status: 500 });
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
  const deleted = await deleteProject(id);
  if (!deleted) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
