import { NextResponse } from "next/server";
import { getAdminByEmail } from "@/lib/db";
import { setAdminSessionCookie, signSessionToken, verifyPassword } from "@/lib/auth";
import { loginSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid credentials" },
        { status: 400 }
      );
    }

    const admin = await getAdminByEmail(parsed.data.email);
    if (!admin || !verifyPassword(parsed.data.password, admin.passwordHash)) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    const token = signSessionToken({
      sub: admin.id,
      email: admin.email,
      name: admin.name,
      role: "admin",
    });
    await setAdminSessionCookie(token, request);

    return NextResponse.json({
      ok: true,
      user: { id: admin.id, email: admin.email, name: admin.name, role: admin.role },
    });
  } catch {
    return NextResponse.json({ error: "Unable to sign in" }, { status: 500 });
  }
}
