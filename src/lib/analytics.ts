/**
 * Privacy-friendly analytics wrapper (GA4).
 * Only non-personal conversion events are sent — never names, emails or phone numbers.
 * GA loads only when NEXT_PUBLIC_GA_ID is set (see components/seo/Analytics.tsx).
 */
type EventName =
  | "whatsapp_click"
  | "booking_step"
  | "enquiry_email_sent"
  | "enquiry_email_failed"
  | "enquiry_whatsapp_opened"
  | "enquiry_copied"
  | "enquiry_receipt_downloaded"
  | "board_request_click";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export function track(event: EventName, params: Record<string, string | number | boolean> = {}) {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;
  window.gtag("event", event, params);
}
