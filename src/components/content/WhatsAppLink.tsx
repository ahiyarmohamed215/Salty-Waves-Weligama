"use client";

import type { ReactNode } from "react";
import { whatsappLink, defaultWhatsappMessage } from "@/lib/whatsapp";
import { track } from "@/lib/analytics";
import { buttonClass } from "@/components/ui/Button";
import { SocialIcon } from "@/components/ui/SocialIcon";

/**
 * WhatsApp Click-to-Chat link with privacy-friendly click tracking
 * (only the page location is sent — never message content).
 */
export function WhatsAppLink({
  message = defaultWhatsappMessage,
  location,
  variant = "light",
  size = "md",
  className,
  children = "Chat on WhatsApp",
  unstyled,
}: {
  message?: string;
  location: string;
  variant?: "primary" | "secondary" | "ghost" | "light" | "outline-light";
  size?: "sm" | "md" | "lg";
  className?: string;
  children?: ReactNode;
  /** Render without button styling (use className instead). */
  unstyled?: boolean;
}) {
  return (
    <a
      href={whatsappLink(message)}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => track("whatsapp_click", { location })}
      className={unstyled ? className : buttonClass(variant, size, className)}
    >
      {!unstyled && <SocialIcon name="whatsapp" className="h-5 w-5" />}
      {children}
      <span className="visually-hidden"> (opens in a new tab)</span>
    </a>
  );
}
