import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

const MAX_BYTES = 6 * 1024 * 1024; // 6 MB

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "No image file provided" }, { status: 400 });
    }

    const ext = ALLOWED_TYPES[file.type];
    if (!ext) {
      return NextResponse.json(
        { error: "Unsupported format. Upload JPG, PNG, WebP, or GIF." },
        { status: 400 }
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "Image must be smaller than 6 MB." },
        { status: 400 }
      );
    }

    const filename = `project-${Date.now()}-${crypto.randomUUID().slice(0, 6)}${ext}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    // Production: upload to Supabase Storage bucket `project-images`
    const sb = getSupabaseAdmin();
    if (sb) {
      const { error } = await sb.storage
        .from("project-images")
        .upload(filename, buffer, { contentType: file.type, upsert: false });
      if (error) {
        return NextResponse.json({ error: `Storage upload failed: ${error.message}` }, { status: 500 });
      }
      const { data: pub } = sb.storage.from("project-images").getPublicUrl(filename);
      return NextResponse.json({ ok: true, url: pub.publicUrl, filename });
    }

    if (process.env.VERCEL) {
      return NextResponse.json(
        {
          error:
            "Set SUPABASE_SERVICE_ROLE_KEY in Vercel to enable persistent uploads to the project-images bucket.",
        },
        { status: 501 }
      );
    }

    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await fs.mkdir(uploadDir, { recursive: true });
    await fs.writeFile(path.join(uploadDir, filename), buffer);

    return NextResponse.json({
      ok: true,
      url: `/uploads/${filename}`,
      filename,
    });
  } catch {
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
