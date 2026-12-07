import emailjs from "@emailjs/browser";
import type { EnquiryData } from "@/types/booking";
import { buildEmailParams } from "@/lib/enquiry";

export interface EmailSendResult {
  ok: boolean;
  reason?: "unconfigured" | "error";
  message: string;
}

/**
 * Send the rental enquiry via EmailJS using browser-safe PUBLIC identifiers.
 * Private SMTP credentials are never used or stored in the client bundle.
 * Enable domain allow-listing, rate limits and CAPTCHA in the EmailJS dashboard.
 */
export function isEmailJsConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID &&
      process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID &&
      process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY,
  );
}

export async function sendEnquiryEmail(data: EnquiryData, reference: string): Promise<EmailSendResult> {
  const serviceId = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;
  const templateId = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID;
  const publicKey = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;

  if (!serviceId || !templateId || !publicKey) {
    return {
      ok: false,
      reason: "unconfigured",
      message:
        "Email sending isn't configured yet on this preview. Your details are still saved below — please send via WhatsApp or copy the summary.",
    };
  }

  try {
    const res = await emailjs.send(serviceId, templateId, buildEmailParams(data, reference), {
      publicKey,
    });
    if (res.status >= 200 && res.status < 300) {
      return {
        ok: true,
        message:
          "Enquiry sent by email. This is NOT a confirmed reservation — we will check stock and reply to confirm availability and the final price.",
      };
    }
    return {
      ok: false,
      reason: "error",
      message: "The email service returned an unexpected response. Please retry, use WhatsApp or copy the summary.",
    };
  } catch {
    return {
      ok: false,
      reason: "error",
      message:
        "We couldn't send the email just now (network or service error). Your form data is kept — retry below, open WhatsApp or copy the summary.",
    };
  }
}
