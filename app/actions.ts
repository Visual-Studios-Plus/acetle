"use server";

import { isEmail, readEnquiry, type EnquiryState } from "@/lib/enquiry";

const FAILED: EnquiryState = {
  status: "error",
  message: "Your request was not sent. The problem is on our side, so please try again in a few minutes.",
};

export async function sendEnquiry(_: EnquiryState, data: FormData): Promise<EnquiryState> {
  // Hidden field that people never see. Bots fill it in, and get a polite nothing.
  if (data.get("website")) return { status: "sent" };

  const result = readEnquiry(data);
  if (!result.ok) return result.state;
  const { business, need, when, contact, like } = result.enquiry;

  const { RESEND_API_KEY, ENQUIRY_TO, ENQUIRY_FROM } = process.env;
  if (!RESEND_API_KEY || !ENQUIRY_TO || !ENQUIRY_FROM) {
    if (process.env.NODE_ENV === "development") {
      console.log("[enquiry] Email is not set up, so this was only logged:", result.enquiry);
      return { status: "sent" };
    }
    console.error("[enquiry] Not sent: set RESEND_API_KEY, ENQUIRY_TO and ENQUIRY_FROM.");
    return FAILED;
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: ENQUIRY_FROM,
        to: ENQUIRY_TO,
        reply_to: isEmail(contact) ? contact : undefined,
        subject: `Website request: ${business}`,
        text: [`Business: ${business}`, `Needs: ${need}`, `When: ${when}`, `Contact: ${contact}`, like && `Liked project: ${like}`].filter(Boolean).join("\n"),
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (res.ok) return { status: "sent" };
    console.error("[enquiry] Resend refused:", res.status, await res.text());
  } catch (error) {
    console.error("[enquiry] Could not reach Resend:", error);
  }
  return FAILED;
}
