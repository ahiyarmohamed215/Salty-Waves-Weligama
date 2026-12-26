"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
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
  X,
} from "lucide-react";
import { Logo } from "./Logo";
import { mainNav } from "./nav";
import { buttonClass } from "@/components/ui/Button";
import { OceanPulse } from "@/components/ui/OceanPulse";
import { PalmDecor } from "@/components/ui/PalmDecor";
import { cn } from "@/lib/utils";
import { whatsappLink, defaultWhatsappMessage } from "@/lib/whatsapp";
import { track } from "@/lib/analytics";
import { getSavedScroll, isReturningByPop } from "@/lib/navigationState";

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;
import { business } from "@/data/business";

const drawerLinks = [
  { href: "/", label: "Home", icon: Home },
  { href: "/surf-lessons/", label: "Surf Lessons & Packages", icon: Sun },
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
  const closeMenuBtnRef = useRef<HTMLButtonElement>(null);
  const didMountRef = useRef(false);

  // Sync scrolled pill state before paint on route switches (Header runs before parent scroll effect)
  useIsomorphicLayoutEffect(() => {
    const y = !didMountRef.current
      ? window.scrollY
      : isReturningByPop(pathname)
        ? (getSavedScroll(pathname) ?? window.scrollY)
        : window.location.hash
          ? window.scrollY
          : 0;
    didMountRef.current = true;
    const nextScrolled = y > 40;
    document.documentElement.dataset.headerSnap = "true";
    setScrolled(nextScrolled);
    const id = requestAnimationFrame(() => {
      delete document.documentElement.dataset.headerSnap;
    });
    return () => {
      cancelAnimationFrame(id);
      delete document.documentElement.dataset.headerSnap;
    };
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled((prev) => (prev ? y > 16 : y > 40));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Allow the mobile bottom app bar "Menu" tab to open this single native modal drawer
  useEffect(() => {
    const open = () => {
      if (dialogRef.current && !dialogRef.current.open) {
        dialogRef.current.showModal();
        requestAnimationFrame(() => closeMenuBtnRef.current?.focus({ preventScroll: true }));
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

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-2.5 pt-2 sm:px-5 sm:pt-3">
      {/* Soft top scrim when docked at top — cross-fades cleanly instead of muddying dark-to-light fill */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none fixed inset-x-0 top-0 -z-20 h-24 bg-gradient-to-b to-transparent transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
          isHome ? "from-ocean-950/45 via-ocean-950/15" : "from-ocean-950/70 via-ocean-950/28",
          scrolled ? "opacity-0" : "opacity-100",
        )}
      />

      {/* Scroll-driven shimmering coastal progress ribbon */}
      <div
        aria-hidden="true"
        className="scroll-wave-bar pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] bg-gradient-to-r from-ocean via-teal to-sunset"
      />

      <a
        href="#main"
        className="visually-hidden pointer-events-auto left-4 top-3 z-[70] rounded-full bg-ocean px-4 py-2 text-sm font-bold text-white shadow-lift focus:fixed"
      >
        Skip to content
      </a>

      <div
        className={cn(
          "pointer-events-auto relative isolate mx-auto flex w-full items-center justify-between gap-3 transition-[max-width,padding,border-radius,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
          scrolled
            ? "max-w-[74rem] translate-y-0.5 rounded-[36px] px-3.5 py-2 sm:px-5 lg:translate-y-1"
            : "max-w-[82rem] translate-y-0 rounded-[16px] px-1.5 py-2 sm:px-3 sm:py-2.5",
        )}
      >
        {/* Dedicated frosted capsule surface — opacity/scale avoids backdrop-filter flicker and corner snaps */}
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0 -z-10 rounded-[inherit] border border-ocean/10 bg-sand-50/94 shadow-[0_14px_34px_-14px_rgb(9_11_13/0.22)] backdrop-blur-md transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
            scrolled ? "scale-100 opacity-100" : "scale-[0.985] opacity-0",
          )}
        />

        <Link href="/" aria-label={`${business.name} — home`} className="shrink-0">
          <Logo light={!scrolled} />
        </Link>

        {/* Desktop floating glass pill navigation */}
        <nav
          aria-label="Main"
          className={cn(
            "hidden items-center rounded-full border p-1 backdrop-blur-xl transition-[background-color,border-color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none lg:flex",
            scrolled
              ? "border-ocean/10 bg-white/85 shadow-inner"
              : "border-white/20 bg-ocean-950/42 shadow-[0_8px_28px_-10px_rgb(9_11_13/0.5)]",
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
                      "relative inline-flex items-center whitespace-nowrap rounded-full px-3.5 py-2 text-[0.86rem] font-semibold transition-colors duration-300 ease-out motion-reduce:transition-none xl:px-4",
                      !scrolled
                        ? active
                          ? "text-ocean"
                          : "btn-wave btn-wave-outline text-white/90 hover:text-white"
                        : active
                          ? "text-white"
                          : "btn-wave btn-wave-ghost text-ink/78 hover:text-ocean",
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute inset-0 z-0 rounded-full shadow-sm transition-[opacity,background-color] duration-200",
                        !scrolled ? "bg-white" : "bg-ocean",
                        active ? "opacity-100" : "opacity-0",
                      )}
                    />
                    <span className="relative z-10">{item.label}</span>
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

          {/* Primary Wave CTA button (desktop) */}
          <span className="hidden lg:inline-flex">
            <Link href="/booking/" className={buttonClass("primary", "sm", "px-5")}>
              Book Now <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </span>

          {/* Compact mobile menu button (also accessible from bottom app bar) */}
          <button
            type="button"
            onClick={() => {
              dialogRef.current?.showModal();
              requestAnimationFrame(() => closeMenuBtnRef.current?.focus({ preventScroll: true }));
            }}
            className={cn(
              "btn-wave inline-flex h-10 w-10 items-center justify-center rounded-full lg:hidden",
              !scrolled
                ? "btn-wave-outline border border-white/25 bg-ocean-950/65 text-white"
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
        data-lenis-prevent
        aria-label="Navigation menu"
        {...({ closedby: "any" } as Record<string, string>)}
        className="menu-sheet-dialog pointer-events-auto m-0 mt-auto h-[min(90dvh,46rem)] max-h-[92dvh] w-full max-w-none overflow-hidden rounded-t-[2rem] bg-ocean p-0 text-white shadow-lift open:flex open:flex-col sm:ml-auto sm:mt-0 sm:h-dvh sm:max-h-dvh sm:w-[26rem] sm:rounded-l-[2rem] sm:rounded-tr-none"
      >
        <div aria-hidden="true" className="ocean-caustics pointer-events-none absolute inset-0 opacity-25" />
        <PalmDecor side="right" className="pointer-events-none absolute -right-10 bottom-20 h-60 w-52 text-white/[0.06]" />

        {/* App sheet drag handle pill (mobile) */}
        <div className="relative flex justify-center pt-2.5 sm:hidden" aria-hidden="true">
          <span className="h-1.5 w-12 rounded-full bg-white/30" />
        </div>

        <div className="relative flex items-center justify-between gap-3 px-5 pb-3 pt-3 sm:px-6 sm:py-5">
          <Logo light />
          <form method="dialog">
            <button
              ref={closeMenuBtnRef}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/12 text-white transition-colors hover:bg-white/20 focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/40"
              aria-label="Close menu"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </form>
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
                        ? "bg-white text-ocean ring-1 ring-white"
                        : "text-white/90 hover:bg-white/10 hover:text-white",
                    )}
                  >
                    <span className="flex items-center gap-3.5">
                      <span
                        className={cn(
                          "inline-flex h-9 w-9 items-center justify-center rounded-xl",
                          active ? "bg-ocean text-white" : "bg-white/10 text-sand",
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
            Book Now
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
