"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { LazyMotion, MotionConfig, domMax } from "motion/react";

/**
 * Global motion & smooth-scrolling shell:
 * - Wraps the site in Motion's `<MotionConfig reducedMotion="user">` + `<LazyMotion features={domMax} strict>`
 *   so spring layout transitions (`layoutId`) and route entrances respect OS reduced-motion automatically.
 * - Runs Lenis inertial wheel scrolling across all pages while preserving native mobile touch inertia,
 *   keyboard navigation, and nested native `<dialog>` scroll areas.
 * - Resets scroll position & residual wheel momentum cleanly on client-side route navigation.
 */
export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let rafId = 0;

    const destroy = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lenisRef.current?.destroy();
      lenisRef.current = null;
    };

    const start = () => {
      destroy();
      if (mq.matches) return;

      const lenis = new Lenis({
        lerp: 0.095,
        wheelMultiplier: 0.95,
        smoothWheel: true,
        syncTouch: false,
        anchors: { offset: -84 },
        prevent: (node) =>
          Boolean(
            node.closest("dialog, [data-lenis-prevent]") ||
              document.querySelector("dialog:modal"),
          ),
      });

      lenisRef.current = lenis;

      const raf = (time: number) => {
        lenis.raf(time);
        rafId = requestAnimationFrame(raf);
      };
      rafId = requestAnimationFrame(raf);
    };

    start();
    mq.addEventListener("change", start);
    return () => {
      mq.removeEventListener("change", start);
      destroy();
    };
  }, []);

  // Drop lingering momentum and land cleanly at top on route switches without a hash target
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis || window.location.hash) return;
    lenis.scrollTo(0, { immediate: true, force: true });
  }, [pathname]);

  return (
    <MotionConfig reducedMotion="user" transition={{ ease: [0.22, 1, 0.36, 1] }}>
      <LazyMotion features={domMax} strict>
        {children}
      </LazyMotion>
    </MotionConfig>
  );
}
