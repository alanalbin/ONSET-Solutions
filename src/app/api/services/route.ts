import { NextResponse } from "next/server";
import { createService, listServices } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { serviceSchema } from "@/lib/validation";

export async function GET() {
  const services = await listServices();
  return NextResponse.json({ services });
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = serviceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid service fields" },
        { status: 400 }
      );
    }

    const service = await createService(parsed.data);
    return NextResponse.json({ ok: true, service }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Unable to create service" }, { status: 500 });
  }
}
