"use client";

import { useEffect, useLayoutEffect } from "react";
import { usePathname } from "next/navigation";
import { getSavedScroll, resolveNavigationKind } from "@/lib/navigationState";

const SELECTOR = "main .reveal, footer .reveal";
const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

function sortVisualOrder(els: HTMLElement[]) {
  return els.sort((a, b) => {
    const ra = a.getBoundingClientRect();
    const rb = b.getBoundingClientRect();
    if (Math.abs(ra.top - rb.top) > 28) return ra.top - rb.top;
    return ra.left - rb.left;
  });
}

function revealBatch(els: HTMLElement[], stepMs = 75, maxDelayMs = 420) {
  const ordered = sortVisualOrder(els);
  ordered.forEach((el, index) => {
    const customDelay = el.dataset.revealDelay;
    const delay = customDelay !== undefined ? `${customDelay}ms` : `${Math.min(index * stepMs, maxDelayMs)}ms`;
    el.style.setProperty("--reveal-delay", delay);
    el.dataset.reveal = "visible";
  });
}

function revealInstantly(el: HTMLElement) {
  el.style.removeProperty("--reveal-delay");
  el.dataset.revealInstant = "true";
  el.dataset.reveal = "visible";
}

/**
 * Progressive-enhancement viewport reveal orchestrator.
 * - Elements render visible in static HTML; JS only primes elements below/entering the fold.
 * - On Back/Forward history navigation (`pop`), everything at or above the restored scroll position
 *   stays visible immediately (no hide-and-replay flicker that feels like a page refresh), while
 *   unseen elements further down still cascade smoothly when scrolling onward.
 * - Re-scans on client-side route transitions and DOM mutations (e.g. catalogue/gallery filters).
 * - Respects prefers-reduced-motion: reduce and provides a CSS scroll-timeline fallback ribbon.
 */
export function MotionOrchestrator() {
  const pathname = usePathname();

  useIsomorphicLayoutEffect(() => {
    const allTargets = () => Array.from(document.querySelectorAll<HTMLElement>(SELECTOR));

    const markAllVisible = () => {
      allTargets().forEach((el) => {
        if (el.dataset.reveal !== "visible") {
          el.dataset.reveal = "visible";
          el.style.removeProperty("--reveal-delay");
        }
      });
    };

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) {
      markAllVisible();
      const main = document.querySelector("main");
      if (!main) return;
      const mo = new MutationObserver(markAllVisible);
      mo.observe(main, { childList: true, subtree: true });
      return () => mo.disconnect();
    }

    const navKind = resolveNavigationKind(pathname);
    const isPopReturn = navKind === "pop";
    const expectedScrollY = isPopReturn ? (getSavedScroll(pathname) ?? window.scrollY) : window.scrollY;
    const vhInit = window.innerHeight;

    // Re-arm footer reveals below the viewport when navigating to another page
    document.querySelectorAll<HTMLElement>("footer .reveal").forEach((el) => {
      const projectedTop = el.getBoundingClientRect().top + window.scrollY - expectedScrollY;
      if (projectedTop >= vhInit) {
        delete el.dataset.reveal;
        delete el.dataset.revealInstant;
      } else if (isPopReturn) {
        revealInstantly(el);
      }
    });

    const io = new IntersectionObserver(
      (entries) => {
        const entering: HTMLElement[] = [];
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const el = entry.target as HTMLElement;
            io.unobserve(el);
            if (el.dataset.reveal !== "visible") {
              entering.push(el);
            }
          }
        }
        if (entering.length > 0) {
          revealBatch(entering);
        }
      },
      { rootMargin: "0px 0px -32px 0px", threshold: 0.02 },
    );

    const rafIds: number[] = [];

    const scan = (elements: HTMLElement[], instantInView = false) => {
      const vh = window.innerHeight;
      const scrollRef = instantInView ? expectedScrollY : window.scrollY;
      const inViewNow: HTMLElement[] = [];
      const instantEls: HTMLElement[] = [];

      for (const el of elements) {
        if (el.dataset.reveal === "visible" || el.dataset.reveal === "hidden") continue;
        const rect = el.getBoundingClientRect();
        if (rect.height === 0 && rect.width === 0) continue;

        const projectedTop = rect.top + window.scrollY - scrollRef;
        const projectedBottom = rect.bottom + window.scrollY - scrollRef;

        if (projectedBottom <= 0) {
          revealInstantly(el);
          instantEls.push(el);
        } else if (projectedTop < vh * (instantInView ? 1.08 : 0.96)) {
          if (instantInView) {
            revealInstantly(el);
            instantEls.push(el);
          } else {
            el.dataset.reveal = "hidden";
            inViewNow.push(el);
          }
        } else {
          el.dataset.reveal = "hidden";
          io.observe(el);
        }
      }

      if (instantEls.length > 0) {
        const id = requestAnimationFrame(() => {
          instantEls.forEach((el) => delete el.dataset.revealInstant);
        });
        rafIds.push(id);
      }

      if (inViewNow.length > 0) {
        const id1 = requestAnimationFrame(() => {
          const id2 = requestAnimationFrame(() => {
            revealBatch(inViewNow, 65, 360);
          });
          rafIds.push(id2);
        });
        rafIds.push(id1);
      }
    };

    scan(allTargets(), isPopReturn);

    // Keep instant reveal active only during the brief post-pop hydration settle (not on user filter clicks)
    const popGraceUntil = isPopReturn ? performance.now() + 200 : 0;

    // Sweep for newly rendered cards when filters or tabs swap DOM nodes
    let mutRaf = 0;
    const mo = new MutationObserver(() => {
      if (mutRaf) return;
      mutRaf = requestAnimationFrame(() => {
        mutRaf = 0;
        scan(allTargets(), performance.now() < popGraceUntil);
      });
    });
    const main = document.querySelector("main");
    if (main) {
      mo.observe(main, { childList: true, subtree: true });
    }

    // Fallback for browsers without native CSS scroll-timeline on the top progress ribbon
    const progressBar = document.querySelector<HTMLElement>(".scroll-wave-bar");
    const needsProgressFallback =
      Boolean(progressBar) && (typeof CSS === "undefined" || !CSS.supports("animation-timeline", "scroll()"));
    const updateProgress = () => {
      if (!needsProgressFallback || !progressBar) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0;
      progressBar.style.transform = `scaleX(${ratio})`;
    };
    updateProgress();

    // Failsafe sweep so Suspense hydration, rapid jumps, or mobile bar resizing never leave an item unseen
    let scrollRaf = 0;
    const sweepVisible = () => {
      if (scrollRaf) return;
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = 0;
        updateProgress();
        const targets = allTargets();
        scan(targets, performance.now() < popGraceUntil);
        const vh = window.innerHeight;
        const stuck = targets.filter((el) => {
          if (el.dataset.reveal !== "hidden") return false;
          const r = el.getBoundingClientRect();
          return r.bottom > 0 && r.top < vh * 0.98;
        });
        if (stuck.length > 0) {
          stuck.forEach((el) => io.unobserve(el));
          if (performance.now() < popGraceUntil) {
            stuck.forEach(revealInstantly);
            const id = requestAnimationFrame(() => {
              stuck.forEach((el) => delete el.dataset.revealInstant);
            });
            rafIds.push(id);
          } else {
            revealBatch(stuck, 60, 320);
          }
        }
      });
    };

    window.addEventListener("scroll", sweepVisible, { passive: true });
    window.addEventListener("resize", sweepVisible, { passive: true });
    const hydrateTimer = window.setTimeout(() => scan(allTargets(), performance.now() < popGraceUntil), 180);
    const safetyTimer = window.setTimeout(sweepVisible, 900);

    return () => {
      io.disconnect();
      mo.disconnect();
      rafIds.forEach((id) => cancelAnimationFrame(id));
      if (mutRaf) cancelAnimationFrame(mutRaf);
      if (scrollRaf) cancelAnimationFrame(scrollRaf);
      window.clearTimeout(hydrateTimer);
      window.clearTimeout(safetyTimer);
      window.removeEventListener("scroll", sweepVisible);
      window.removeEventListener("resize", sweepVisible);
    };
  }, [pathname]);

  return null;
}
