"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Compass,
  HelpCircle,
  Home,
  Images,
  Info,
  Mail,
  Menu,
  MessageCircle,
  Sun,
  Tag,
  Waves,
  X,
} from "lucide-react";
import { Logo } from "./Logo";
import { mainNav } from "./nav";
import { buttonClass } from "@/components/ui/Button";
import { MotionToggle } from "@/components/ui/MotionToggle";
import { OceanPulse } from "@/components/ui/OceanPulse";
import { SocialIcon } from "@/components/ui/SocialIcon";
import { PalmDecor } from "@/components/ui/PalmDecor";
import { cn } from "@/lib/utils";
import { whatsappLink, defaultWhatsappMessage } from "@/lib/whatsapp";
import { track } from "@/lib/analytics";
import { business } from "@/data/business";

const drawerLinks = [
  { href: "/", label: "Home", icon: Home },
  { href: "/surfboard-rental-weligama/", label: "Surfboard Fleet", icon: Waves },
  { href: "/surf-lessons/", label: "Beach Surf Sessions", icon: Sun },
  { href: "/pricing/", label: "Prices & Packages", icon: Tag },
  { href: "/surfing-weligama/", label: "Weligama Guide", icon: Compass },
  { href: "/gallery/", label: "Photo Gallery", icon: Images },
  { href: "/blog/", label: "Surf Blog", icon: BookOpen },
  { href: "/about/", label: "About Us", icon: Info },
  { href: "/faq/", label: "FAQ", icon: HelpCircle },
  { href: "/contact/", label: "Contact & Map", icon: Mail },
] as const;

export const OPEN_MENU_EVENT = "sw:open-menu";

export function Header() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Allow the mobile bottom app bar "Menu" tab to open this single native modal drawer
  useEffect(() => {
    const open = () => {
      if (dialogRef.current && !dialogRef.current.open) {
        dialogRef.current.showModal();
      }
    };
    window.addEventListener(OPEN_MENU_EVENT, open);
    return () => window.removeEventListener(OPEN_MENU_EVENT, open);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    dialogRef.current?.close();
  }, [pathname]);

  // Progressive light-dismiss fallback where <dialog closedby="any"> is unsupported (Safari)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;
    const outside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    const onDown = (e: PointerEvent) => {
      pressedOutside = outside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && outside(e)) dialog.close();
    };
    dialog.addEventListener("pointerdown", onDown);
    dialog.addEventListener("pointerup", onUp);
    return () => {
      dialog.removeEventListener("pointerdown", onDown);
      dialog.removeEventListener("pointerup", onUp);
    };
  }, []);

  const transparent = isHome && !scrolled;

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[padding,background-color] duration-300",
        scrolled ? "px-2.5 pt-2 sm:px-5 lg:pt-3" : "px-0 pt-0",
      )}
    >
      {/* Scroll-driven shimmering ocean wave progress ribbon */}
      <div
        aria-hidden="true"
        className="scroll-wave-bar pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] bg-gradient-to-r from-teal-400 via-sunset to-amber-300"
      />

      <a
        href="#main"
        className="visually-hidden left-4 top-3 z-[70] rounded-full bg-ocean px-4 py-2 text-sm font-bold text-white shadow-lift focus:fixed"
      >
        Skip to content
      </a>

      <div
        className={cn(
          "mx-auto flex max-w-7xl items-center justify-between gap-3 transition-[background-color,box-shadow,border-color,border-radius,padding] duration-300",
          scrolled
            ? "rounded-full border border-ocean/10 bg-sand-50/90 px-3.5 py-2 shadow-[0_14px_38px_-14px_rgb(18_60_64/0.32)] backdrop-blur-2xl sm:px-5"
            : transparent
              ? "px-4 py-3.5 sm:px-8 sm:py-5"
              : "border-b border-white/10 bg-ocean/70 px-4 py-3 backdrop-blur-xl sm:px-8",
        )}
      >
        <Link href="/" aria-label={`${business.name} — home`} className="shrink-0">
          <Logo light={!scrolled} />
        </Link>

        {/* Desktop floating glass pill navigation */}
        <nav
          aria-label="Main"
          className={cn(
            "hidden items-center rounded-full border p-1 transition-colors lg:flex",
            scrolled
              ? "border-ocean/10 bg-white/80 shadow-inner"
              : "border-white/20 bg-ocean-950/35 shadow-[0_8px_28px_-10px_rgb(10_36_39/0.45)] backdrop-blur-xl",
          )}
        >
          <ul className="flex items-center gap-0.5">
            {mainNav.map((item) => {
              const active = pathname.startsWith(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "btn-wave relative inline-flex items-center rounded-full px-3.5 py-2 text-[0.86rem] font-semibold transition-colors xl:px-4",
                      !scrolled
                        ? active
                          ? "btn-wave-primary bg-sunset text-white shadow-sm"
                          : "btn-wave-outline text-white/90 hover:text-white"
                        : active
                          ? "btn-wave-secondary bg-ocean text-white shadow-sm"
                          : "btn-wave-ghost text-ink/80 hover:text-ocean",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Right actions */}
        <div className="flex shrink-0 items-center gap-2">
          {/* Compact live Sri Lanka status pill on tablet widths only */}
          <span className="hidden md:inline-flex lg:hidden">
            <OceanPulse compact light={!scrolled} />
          </span>

          {/* Subtle site-wide Pause / Play wave animations control (desktop) */}
          <span className="hidden lg:inline-flex">
            <MotionToggle light={!scrolled} />
          </span>

          {/* Quick WhatsApp circular icon button (wide desktop) */}
          <span className="hidden xl:inline-flex">
            <a
              href={whatsappLink(defaultWhatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track("whatsapp_click", { location: "header" })}
              aria-label="Message Salty Waves on WhatsApp"
              className="btn-wave btn-wave-whatsapp inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#25D366] text-white shadow-sm"
            >
              <SocialIcon name="whatsapp" className="h-5 w-5" />
            </a>
          </span>

          {/* Primary Wave CTA button (desktop) */}
          <span className="hidden lg:inline-flex">
            <Link href="/booking/" className={buttonClass("primary", "sm", "px-5")}>
              Rent a Board <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </span>

          {/* Compact mobile menu button (also accessible from bottom app bar) */}
          <button
            type="button"
            onClick={() => dialogRef.current?.showModal()}
            className={cn(
              "btn-wave inline-flex h-10 w-10 items-center justify-center rounded-full lg:hidden",
              !scrolled
                ? "btn-wave-outline border border-white/25 bg-ocean-950/35 text-white backdrop-blur-md"
                : "btn-wave-secondary bg-ocean text-white",
            )}
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Mobile app-style slide-up / side sheet drawer — native modal <dialog> */}
      <dialog
        ref={dialogRef}
        aria-label="Navigation menu"
        {...({ closedby: "any" } as Record<string, string>)}
        className="m-0 mt-auto h-[min(90dvh,46rem)] max-h-[92dvh] w-full max-w-none overflow-hidden rounded-t-[2rem] bg-ocean p-0 text-white shadow-lift open:flex open:flex-col sm:ml-auto sm:mt-0 sm:h-dvh sm:max-h-dvh sm:w-[26rem] sm:rounded-l-[2rem] sm:rounded-tr-none"
      >
        <div aria-hidden="true" className="ocean-caustics pointer-events-none absolute inset-0 opacity-60" />
        <PalmDecor side="right" className="pointer-events-none absolute -right-10 bottom-20 h-60 w-52 text-ocean-950/30" />

        {/* App sheet drag handle pill (mobile) */}
        <div className="relative flex justify-center pt-2.5 sm:hidden" aria-hidden="true">
          <span className="h-1.5 w-12 rounded-full bg-white/30" />
        </div>

        <div className="relative flex items-center justify-between gap-3 px-5 pb-3 pt-3 sm:px-6 sm:py-5">
          <Logo light />
          <div className="flex items-center gap-2">
            <MotionToggle light />
            <form method="dialog">
              <button
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/12 text-white hover:bg-white/20"
                aria-label="Close menu"
                autoFocus
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </form>
          </div>
        </div>

        <div className="relative px-5 pb-3 sm:px-6">
          <OceanPulse compact light />
        </div>

        <nav aria-label="Mobile menu" className="relative flex-1 overflow-y-auto px-4 py-2 sm:px-5">
          <ul className="grid grid-cols-1 gap-1 sm:gap-1.5">
            {drawerLinks.map(({ href, label, icon: Icon }) => {
              const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    onClick={() => dialogRef.current?.close()}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex min-h-[3.1rem] items-center justify-between rounded-2xl px-4 py-2.5 font-display text-lg font-semibold transition-colors",
                      active
                        ? "bg-white/15 text-sunset ring-1 ring-white/20"
                        : "text-white/90 hover:bg-white/10 hover:text-white",
                    )}
                  >
                    <span className="flex items-center gap-3.5">
                      <span
                        className={cn(
                          "inline-flex h-9 w-9 items-center justify-center rounded-xl",
                          active ? "bg-sunset text-white" : "bg-white/10 text-teal-200",
                        )}
                      >
                        <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                      </span>
                      {label}
                    </span>
                    <ArrowRight className="h-4 w-4 opacity-45" aria-hidden="true" />
                  </Link>
                </li>
              );
            })}
          </ul>
          <div className="mt-4 flex items-center justify-center gap-4 px-2 pb-2 text-xs text-white/60">
            <Link href="/rental-terms/" onClick={() => dialogRef.current?.close()} className="hover:text-white">
              Rental Terms
            </Link>
            <span aria-hidden="true">·</span>
            <Link href="/privacy-policy/" onClick={() => dialogRef.current?.close()} className="hover:text-white">
              Privacy Policy
            </Link>
          </div>
        </nav>

        <div className="safe-bottom relative grid grid-cols-2 gap-2.5 border-t border-white/12 bg-ocean-950/55 p-4 backdrop-blur-md sm:grid-cols-1 sm:p-5">
          <Link href="/booking/" onClick={() => dialogRef.current?.close()} className={buttonClass("primary", "md", "w-full")}>
            Rent a Board
          </Link>
          <a
            href={whatsappLink(defaultWhatsappMessage)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track("whatsapp_click", { location: "mobile_drawer" })}
            className={buttonClass("whatsapp", "md", "w-full")}
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" /> WhatsApp
          </a>
        </div>
      </dialog>
    </header>
  );
}
