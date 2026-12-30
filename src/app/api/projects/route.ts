import { NextResponse } from "next/server";
import { createProject, listProjects } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { projectSchema } from "@/lib/validation";
import { isSafeUrl } from "@/lib/utils";

export async function GET() {
  const projects = await listProjects();
  return NextResponse.json({ projects });
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = projectSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid project fields" },
        { status: 400 }
      );
    }
    if (!isSafeUrl(parsed.data.imageUrl)) {
      return NextResponse.json({ error: "Invalid image URL" }, { status: 400 });
    }
    if (parsed.data.liveUrl && !isSafeUrl(parsed.data.liveUrl)) {
      return NextResponse.json({ error: "Invalid live URL" }, { status: 400 });
    }

    const project = await createProject(parsed.data);
    return NextResponse.json({ ok: true, project }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Unable to create project" }, { status: 500 });
  }
}
