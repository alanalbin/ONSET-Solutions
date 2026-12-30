import type { EnquiryItem } from "@/types";
import { logNotification } from "@/lib/db";

export async function notifyNewEnquiry(enquiry: EnquiryItem): Promise<void> {
  const recipient = process.env.NOTIFICATION_TO_EMAIL || "onsetsolutions.in@gmail.com";
  const from = process.env.NOTIFICATION_FROM_EMAIL || "OnSet Solutions <onsetsolutions.in@gmail.com>";
  const subject = `New Project Enquiry: ${enquiry.companyName || enquiry.fullName} (${enquiry.industry})`;
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    await logNotification({
      enquiryId: enquiry.id,
      recipient,
      subject,
      channel: "log",
      status: "logged",
    });
    return;
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [recipient],
        reply_to: enquiry.email,
        subject,
        text: [
          `New project enquiry received on OnSet Solutions`,
          ``,
          `Name: ${enquiry.fullName}`,
          `Company: ${enquiry.companyName || "—"}`,
          `Email: ${enquiry.email}`,
          `Phone: ${enquiry.phone}`,
          `Industry: ${enquiry.industry}`,
          `Solution Type: ${enquiry.solutionType}`,
          `Estimated Budget: ${enquiry.budget}`,
          `Preferred Contact: ${enquiry.preferredContact}`,
          ``,
          `Description:`,
          enquiry.description,
        ].join("\n"),
      }),
    });

    await logNotification({
      enquiryId: enquiry.id,
      recipient,
      subject,
      channel: "email",
      status: res.ok ? "sent" : "failed",
    });
  } catch {
    await logNotification({
      enquiryId: enquiry.id,
      recipient,
      subject,
      channel: "email",
      status: "failed",
    });
  }
}
