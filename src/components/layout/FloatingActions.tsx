"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarCheck2, Home, Menu, Sun, Tag } from "lucide-react";
import { whatsappLink, defaultWhatsappMessage } from "@/lib/whatsapp";
import { track } from "@/lib/analytics";
import { SocialIcon } from "@/components/ui/SocialIcon";
import { OPEN_MENU_EVENT } from "@/components/layout/Header";
import { cn } from "@/lib/utils";

/**
 * Floating WhatsApp quick chat button + native app-style bottom navigation bar on mobile (< lg).
 * The center raised sunset pill jumps directly to the 4-step booking wizard; "More" opens
 * Header's native <dialog> app sheet so all pages are one thumb-tap away.
 */
export function FloatingActions() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const isPricing = pathname.startsWith("/pricing");
  const isBooking = pathname.startsWith("/booking");
  const isLessons = pathname.startsWith("/surf-lessons");
  const isMoreActive = !isHome && !isPricing && !isBooking && !isLessons;

  function openMenuSheet() {
    window.dispatchEvent(new Event(OPEN_MENU_EVENT));
  }

  return (
    <>
      {/* Floating WhatsApp CTA with soft ripple ring — clears mobile bottom nav + wave rim + iOS safe area */}
      <span className="ripple-ring fixed bottom-[calc(6.25rem+env(safe-area-inset-bottom,0px))] right-3.5 z-40 inline-flex rounded-full text-[#22C35E] sm:right-4 lg:bottom-6 lg:right-6">
        <a
          href={whatsappLink(defaultWhatsappMessage)}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => track("whatsapp_click", { location: "floating" })}
          aria-label="Chat with Salty Waves on WhatsApp (opens in a new tab)"
          className="btn-wave btn-wave-whatsapp inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#22C35E] text-white shadow-[0_12px_28px_-8px_rgb(9_11_13/0.45)] sm:h-14 sm:w-14"
        >
          <SocialIcon name="whatsapp" className="h-6 w-6 sm:h-7 sm:w-7" />
        </a>
      </span>

      {/* Mobile app-style bottom tab navigation bar (hidden on /booking/ so the sticky checkout bar owns the bottom edge) */}
      {!isBooking && (
      <nav
        aria-label="App navigation"
        className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-ocean/10 bg-sand-50/94 shadow-[0_-10px_34px_-12px_rgb(9_11_13/0.2)] backdrop-blur-2xl lg:hidden"
      >
        {/* Subtle rolling wave rim along the top edge of the app bar */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 24"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 -top-2.5 h-2.5 w-full text-sand-50/92"
        >
          <path
            fill="currentColor"
            d="M0 16c180 10 360-12 540-4 90 4 135-10 180-10s90 14 180 10c180-8 360 14 540 4v8H0Z"
          />
        </svg>

        <ul className="mx-auto grid max-w-lg grid-cols-5 items-end px-1.5 pt-1.5">
          <li>
            <TabLink href="/" active={isHome} label="Home">
              <Home className="h-5 w-5" aria-hidden="true" />
            </TabLink>
          </li>
          <li>
            <TabLink href="/pricing/" active={isPricing} label="Prices">
              <Tag className="h-5 w-5" aria-hidden="true" />
            </TabLink>
          </li>

          {/* Elevated glowing center booking button */}
          <li className="flex flex-col items-center">
            <span className="ripple-ring relative -mt-5 inline-flex rounded-full text-sunset">
              <Link
                href="/booking/"
                aria-current={isBooking ? "page" : undefined}
                className={cn(
                  "btn-wave btn-wave-primary inline-flex h-13 w-13 items-center justify-center rounded-full bg-sunset text-white shadow-[0_12px_28px_-6px_rgb(166_79_40/0.78)] ring-4 ring-sand-50",
                  isBooking && "ring-sunset/25",
                )}
                aria-label="Book a board rental or surf lesson"
              >
                <CalendarCheck2 className="h-6 w-6" aria-hidden="true" />
              </Link>
            </span>
            <span
              className={cn(
                "mt-0.5 text-[0.65rem] font-bold tracking-tight",
                isBooking ? "text-sunset-600" : "text-ocean",
              )}
            >
              Book
            </span>
          </li>

          <li>
            <TabLink href="/surf-lessons/" active={isLessons} label="Lessons">
              <Sun className="h-5 w-5" aria-hidden="true" />
            </TabLink>
          </li>

          <li>
            <button
              type="button"
              onClick={openMenuSheet}
              aria-label="Open full navigation menu"
              className={cn(
                "relative flex min-h-[3.1rem] w-full flex-col items-center justify-center gap-0.5 rounded-2xl px-1 py-1 text-[0.65rem] font-bold transition-colors active:scale-95",
                isMoreActive ? "text-teal" : "text-ocean/65 hover:text-ocean",
              )}
            >
              <span
                className={cn(
                  "inline-flex h-7 w-11 items-center justify-center rounded-full transition-colors",
                  isMoreActive && "bg-teal/14",
                )}
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </span>
              <span>More</span>
            </button>
          </li>
        </ul>
      </nav>
      )}
    </>
  );
}

function TabLink({
  href,
  active,
  label,
  children,
}: {
  href: string;
  active: boolean;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative flex min-h-[3.1rem] w-full flex-col items-center justify-center gap-0.5 rounded-2xl px-1 py-1 text-[0.65rem] font-bold transition-colors active:scale-95",
        active ? "text-ocean" : "text-ocean/55 hover:text-ocean",
      )}
    >
      <span className="relative inline-flex h-7 w-11 items-center justify-center rounded-full">
        <span
          aria-hidden="true"
          className={cn(
            "absolute inset-0 rounded-full bg-ocean transition-opacity duration-200",
            active ? "opacity-100" : "opacity-0",
          )}
        />
        <span className={cn("relative z-10 transition-colors duration-200", active && "text-white")}>{children}</span>
      </span>
      <span>{label}</span>
      <span
        aria-hidden="true"
        className={cn(
          "absolute -top-1.5 h-1 w-5 rounded-full bg-sunset transition-opacity duration-200",
          active ? "opacity-100" : "opacity-0",
        )}
      />
    </Link>
  );
}
