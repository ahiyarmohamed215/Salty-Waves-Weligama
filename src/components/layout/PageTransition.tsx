"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { m, useReducedMotion } from "motion/react";

let hasCompletedInitialRender = false;
const SWELL_EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Motion-driven page entrance transition rendered inside `app/template.tsx` so every
 * client-side route swap smoothly glides in like a fresh swell without delaying first LCP.
 * Clears inline transform on finish so descendant `position: sticky` panels always stick.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  const prefersReduced = useReducedMotion();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [animateRoute] = useState(() => hasCompletedInitialRender);

  useEffect(() => {
    hasCompletedInitialRender = true;
  }, []);

  const shouldAnimate = animateRoute && !prefersReduced;

  return (
    <>
      {shouldAnimate && (
        <>
          {/* Whisper-soft dark-ink dissolve to bridge light/dark route swaps */}
          <m.div
            aria-hidden="true"
            initial={{ opacity: 0.22 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 0.42, ease: SWELL_EASE }}
            className="pointer-events-none fixed inset-0 z-[55] bg-ocean-950"
          />
          {/* Subtle top route sweep bar */}
          <m.div
            aria-hidden="true"
            initial={{ scaleX: 0, opacity: 1 }}
            animate={{ scaleX: [0, 0.85, 1], opacity: [1, 1, 0] }}
            transition={{ duration: 0.56, times: [0, 0.65, 1], ease: SWELL_EASE }}
            className="pointer-events-none fixed inset-x-0 top-0 z-[65] h-[3px] origin-left bg-gradient-to-r from-sand via-sunset to-teal-200"
          />
        </>
      )}

      <m.div
        ref={wrapperRef}
        initial={shouldAnimate ? { opacity: 0, y: 18 } : false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.48, ease: SWELL_EASE }}
        onAnimationComplete={() => {
          if (wrapperRef.current) {
            wrapperRef.current.style.transform = "";
          }
        }}
      >
        {children}
      </m.div>
    </>
  );
}
