"use client";

import { useEffect, useLayoutEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { LazyMotion, MotionConfig, domMax } from "motion/react";
import {
  getSavedScroll,
  initNavigationTracker,
  resolveNavigationState,
} from "@/lib/navigationState";

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * Global motion & scroll-restoration shell:
 * - Uses native off-main-thread browser compositor scrolling (no non-passive wheel hijack
 *   or idle requestAnimationFrame loop) with CSS `scroll-behavior: smooth` for `#anchor` jumps.
 * - Wraps the site in Motion's `<MotionConfig reducedMotion="user">` + `<LazyMotion features={domMax} strict>`.
 * - Forward navigations open cleanly at `y = 0`; Back/Forward restores the saved scroll offset before paint.
 */
export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  useEffect(() => {
    initNavigationTracker();
  }, []);

  useIsomorphicLayoutEffect(() => {
    const { kind } = resolveNavigationState(pathname);
    if (kind === "initial") return;

    if (kind === "pop") {
      const saved = getSavedScroll(pathname);
      if (saved === undefined) return;

      window.scrollTo({ top: saved, left: 0, behavior: "instant" });

      let userMoved = false;
      const cancelSync = () => {
        userMoved = true;
      };
      window.addEventListener("wheel", cancelSync, { passive: true, once: true });
      window.addEventListener("touchstart", cancelSync, { passive: true, once: true });
      window.addEventListener("keydown", cancelSync, { passive: true, once: true });

      const raf = requestAnimationFrame(() => {
        if (!userMoved && Math.abs(window.scrollY - saved) > 2) {
          window.scrollTo({ top: saved, left: 0, behavior: "instant" });
        }
      });

      return () => {
        cancelAnimationFrame(raf);
        window.removeEventListener("wheel", cancelSync);
        window.removeEventListener("touchstart", cancelSync);
        window.removeEventListener("keydown", cancelSync);
      };
    }

    if (!window.location.hash) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
  }, [pathname]);

  return (
    <MotionConfig reducedMotion="user" transition={{ ease: [0.22, 1, 0.36, 1] }}>
      <LazyMotion features={domMax} strict>
        {children}
      </LazyMotion>
    </MotionConfig>
  );
}
