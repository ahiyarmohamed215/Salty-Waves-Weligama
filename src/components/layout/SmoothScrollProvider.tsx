"use client";

import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { LazyMotion, MotionConfig, domMax } from "motion/react";
import {
  getSavedScroll,
  initNavigationTracker,
  resolveNavigationState,
} from "@/lib/navigationState";

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * Global motion & smooth-scrolling shell:
 * - Wraps the site in Motion's `<MotionConfig reducedMotion="user">` + `<LazyMotion features={domMax} strict>`.
 * - Runs Lenis inertial wheel scrolling across all pages while preserving native mobile touch inertia,
 *   keyboard navigation, and nested native `<dialog>` scroll areas.
 * - On forward clicks (`push`), resets cleanly to scroll top with no leftover wheel momentum.
 * - On browser Back/Forward (`pop`), restores and syncs Lenis straight to the saved scroll coordinate
 *   instead of slamming back to `y = 0`.
 */
export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    initNavigationTracker();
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

  useIsomorphicLayoutEffect(() => {
    const { kind } = resolveNavigationState(pathname);
    if (kind === "initial") return;

    const lenis = lenisRef.current;

    if (kind === "pop") {
      const saved = getSavedScroll(pathname);
      const apply = (y: number) => {
        window.scrollTo({ top: y, left: 0, behavior: "instant" });
        lenis?.scrollTo(y, { immediate: true, force: true });
      };

      if (saved === undefined) {
        lenis?.scrollTo(window.scrollY, { immediate: true, force: true });
        return;
      }

      apply(saved);

      // Re-sync once if Next.js or deferred Suspense finishes adjusting layout right after popstate
      let userMoved = false;
      const cancelSync = () => {
        userMoved = true;
      };
      window.addEventListener("wheel", cancelSync, { passive: true, once: true });
      window.addEventListener("touchstart", cancelSync, { passive: true, once: true });
      window.addEventListener("keydown", cancelSync, { passive: true, once: true });

      const raf = requestAnimationFrame(() => {
        if (!userMoved && Math.abs(window.scrollY - saved) > 2) {
          apply(saved);
        }
      });

      return () => {
        cancelAnimationFrame(raf);
        window.removeEventListener("wheel", cancelSync);
        window.removeEventListener("touchstart", cancelSync);
        window.removeEventListener("keydown", cancelSync);
      };
    }

    // Forward push navigation: clear residual inertia and start cleanly at top unless linking to a #hash
    if (!window.location.hash) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      lenis?.scrollTo(0, { immediate: true, force: true });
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
