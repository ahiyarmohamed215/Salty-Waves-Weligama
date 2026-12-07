import { business } from "@/data/business";

/** Build a wa.me Click-to-Chat link with URL-encoded prefilled text. */
export function whatsappLink(text?: string, number: string = business.whatsappNumber): string {
  const base = `https://wa.me/${number.replace(/\D/g, "")}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

export const defaultWhatsappMessage =
  "Hi Salty Waves! 🌊 I'd like to ask about renting a surfboard in Weligama.";
