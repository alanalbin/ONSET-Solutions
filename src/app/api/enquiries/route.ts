import { NextResponse } from "next/server";
import { createEnquiry, listEnquiries } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { enquirySchema } from "@/lib/validation";
import { notifyNewEnquiry } from "@/lib/email";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const enquiries = await listEnquiries();
  return NextResponse.json({ enquiries });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = enquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Please check your enquiry fields",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const enquiry = await createEnquiry({
      fullName: parsed.data.fullName,
      companyName: parsed.data.companyName || "",
      email: parsed.data.email,
      phone: parsed.data.phone,
      industry: parsed.data.industry,
      solutionType: parsed.data.solutionType,
      description: parsed.data.description,
      budget: parsed.data.budget,
      preferredContact: parsed.data.preferredContact,
    });

    await notifyNewEnquiry(enquiry);

    return NextResponse.json({ ok: true, enquiry }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to submit enquiry. Please try again." },
      { status: 500 }
    );
  }
}
