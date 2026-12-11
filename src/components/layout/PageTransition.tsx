"use client";

import { useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { m, useReducedMotion } from "motion/react";
import { resolveNavigationKind } from "@/lib/navigationState";

const SWELL_EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Motion-driven entrance transition mounted inside `app/template.tsx`:
 * - Initial load: instant (`initial={false}`) so LCP is never delayed.
 * - Forward link navigation (`push`): crisp, airy upward swell with no reload bar or dark flash.
 * - Browser Back/Forward (`pop`): instant seamless return right to the restored scroll spot.
 * Clears inline transform once settled so descendant `position: sticky` panels keep sticking.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const prefersReduced = useReducedMotion();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [navKind] = useState(() => resolveNavigationKind(pathname));

  const shouldAnimate = navKind === "push" && !prefersReduced;

  return (
    <m.div
      ref={wrapperRef}
      initial={shouldAnimate ? { opacity: 0, y: 12 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, ease: SWELL_EASE }}
      onAnimationComplete={() => {
        if (wrapperRef.current) {
          wrapperRef.current.style.transform = "";
        }
      }}
    >
      {children}
    </m.div>
  );
}
