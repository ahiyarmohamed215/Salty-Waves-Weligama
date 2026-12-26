"use client";

import { useEffect, useRef } from "react";

/**
 * Art-directed responsive photorealistic beach hero backdrop using separate mobile/desktop
 * wrappers instead of `<picture><source media>` so React client-side navigation back to `/`
 * never hits the dynamic `<source>` media-evaluation race (wrong orientation or blank frame).
 * - Mobile (`< 1024px`): tall 9:16 portrait shot with the Salty Waves surfboard centered.
 * - Desktop (`>= 1024px`): wide 16:9 shot with the surfboard framed on the right third.
 * Adds subtle GPU-composited pointer parallax & scroll depth on fine pointers.
 */
export function HeroBeachBackdrop() {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = layerRef.current;
    if (!el) return;
    const allowed = window.matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)");
    if (!allowed.matches) return;

    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    let scrollY = 0;
    let raf = 0;

    const tick = () => {
      cx += (tx - cx) * 0.06;
      cy += (ty - cy) * 0.06;
      el.style.transform = `translate3d(${cx.toFixed(2)}px, ${(cy + scrollY).toFixed(2)}px, 0) scale(1.045)`;
      if (Math.abs(tx - cx) > 0.05 || Math.abs(ty - cy) > 0.05) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = 0;
      }
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      tx = -nx * 18;
      ty = -ny * 10;
      schedule();
    };

    const onScroll = () => {
      const ratio = Math.min(Math.max(window.scrollY / window.innerHeight, 0), 1);
      scrollY = ratio * 38;
      if (tx !== 0 || ty !== 0 || scrollY !== 0) {
        schedule();
      }
    };

    onScroll();
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      el.style.transform = "";
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden bg-ocean">
      <div
        ref={layerRef}
        className="hero-kenburns absolute inset-0 lg:scale-[1.03] lg:will-change-transform"
      >
        {/* Mobile portrait backdrop (< 1024px): centered Salty Waves surfboard */}
        <span className="block h-full w-full bg-[url('/images/home/hero-mobile.webp')] bg-cover bg-[50%_54%] lg:hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/home/hero-mobile.webp"
            alt="Cream and terracotta Salty Waves Weligama surfboard standing in golden wet sand with rolling turquoise waves and Taprobane Island at twilight"
            width={756}
            height={1344}
            loading="eager"
            fetchPriority="high"
            className="block h-full w-full object-cover object-[50%_54%]"
          />
        </span>

        {/* Desktop landscape backdrop (>= 1024px): surfboard on the right third */}
        <span className="hidden h-full w-full bg-[url('/images/home/hero-desktop.webp')] bg-cover bg-[64%_55%] lg:block">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/home/hero-desktop.webp"
            alt="Cream and terracotta Salty Waves Weligama surfboard standing in golden wet sand on the right third of Weligama Bay at sunset"
            width={1344}
            height={756}
            loading="eager"
            fetchPriority="high"
            className="block h-full w-full object-cover object-[64%_55%]"
          />
        </span>
      </div>

      {/* Subtle warm coastal sea-spray sparkle motes (desktop only to keep mobile hero crisp) */}
      <span aria-hidden="true" className="spray-float hidden lg:block absolute left-[18%] top-[54%] h-2 w-2 rounded-full bg-amber-100/45 blur-[1px]" />
      <span aria-hidden="true" className="spray-float hidden lg:block absolute left-[46%] top-[64%] h-1.5 w-1.5 rounded-full bg-teal-200/45 blur-[0.5px] [animation-delay:-2.4s]" />
      <span aria-hidden="true" className="spray-float hidden lg:block absolute left-[82%] top-[44%] h-2 w-2 rounded-full bg-amber-200/40 blur-[1px] [animation-delay:-4.6s]" />
    </div>
  );
}
