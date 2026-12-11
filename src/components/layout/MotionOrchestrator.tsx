"use client";

import { useEffect, useLayoutEffect } from "react";
import { usePathname } from "next/navigation";
import {
  getMaxScroll,
  getSavedScroll,
  markPathVisited,
  resolveNavigationState,
} from "@/lib/navigationState";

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

function revealBatch(els: HTMLElement[], stepMs = 45, maxDelayMs = 180) {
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
 * Viewport reveal orchestrator designed so static pages NEVER feel like they are reloading:
 * - Elements already inside the initial viewport stay solidly painted (never hidden to opacity: 0).
 * - Only unseen sections scrolling up from below the fold gently glide into view.
 * - On Back/Forward history navigation (including mobile swipe-back) or revisiting a route seen
 *   this session, every element down to the furthest previously seen viewport stays immediately visible.
 * - Provides the CSS scroll-timeline fallback for `.scroll-wave-bar`.
 */
export function MotionOrchestrator() {
  const pathname = usePathname();

  useIsomorphicLayoutEffect(() => {
    const allTargets = () => Array.from(document.querySelectorAll<HTMLElement>(SELECTOR));

    const clearInstantNextFrame = (els: HTMLElement[], rafIds: number[]) => {
      if (els.length === 0) return;
      const id = requestAnimationFrame(() => {
        els.forEach((el) => delete el.dataset.revealInstant);
      });
      rafIds.push(id);
    };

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

    const { kind, revisited } = resolveNavigationState(pathname);
    const isPop = kind === "pop";
    const expectedScrollY = isPop ? (getSavedScroll(pathname) ?? window.scrollY) : window.scrollY;
    const vhInit = window.innerHeight;
    // On revisits, keep everything previously scrolled past immediately painted
    const seenCutoffDocY = revisited ? Math.max(expectedScrollY, getMaxScroll(pathname)) + vhInit * 1.15 : expectedScrollY + vhInit * 0.98;

    const rafIds: number[] = [];

    // Footer stays mounted across routes — keep visible when already seen or in view on revisit
    const footerInstant: HTMLElement[] = [];
    document.querySelectorAll<HTMLElement>("footer .reveal").forEach((el) => {
      const docTop = el.getBoundingClientRect().top + window.scrollY;
      if (docTop >= seenCutoffDocY && !revisited) {
        delete el.dataset.reveal;
        delete el.dataset.revealInstant;
      } else if (docTop < seenCutoffDocY) {
        revealInstantly(el);
        footerInstant.push(el);
      }
    });
    clearInstantNextFrame(footerInstant, rafIds);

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
      { rootMargin: "0px 0px -16px 0px", threshold: 0.01 },
    );

    const scan = (elements: HTMLElement[], animateInView = false) => {
      const vh = window.innerHeight;
      const inViewAnimate: HTMLElement[] = [];
      const instantEls: HTMLElement[] = [];

      for (const el of elements) {
        if (el.dataset.reveal === "visible" || el.dataset.reveal === "hidden") continue;
        const rect = el.getBoundingClientRect();
        if (rect.height === 0 && rect.width === 0) continue;

        const docTop = rect.top + window.scrollY;
        const visibleInCutoff = animateInView
          ? rect.top < vh * 0.98
          : docTop < Math.max(seenCutoffDocY, window.scrollY + vh * 0.98);

        if (rect.bottom <= 0) {
          revealInstantly(el);
          instantEls.push(el);
        } else if (visibleInCutoff) {
          if (animateInView) {
            el.dataset.reveal = "hidden";
            inViewAnimate.push(el);
          } else {
            revealInstantly(el);
            instantEls.push(el);
          }
        } else {
          el.dataset.reveal = "hidden";
          io.observe(el);
        }
      }

      clearInstantNextFrame(instantEls, rafIds);

      if (inViewAnimate.length > 0) {
        const id1 = requestAnimationFrame(() => {
          const id2 = requestAnimationFrame(() => {
            revealBatch(inViewAnimate, 35, 140);
          });
          rafIds.push(id2);
        });
        rafIds.push(id1);
      }
    };

    // Never flash-hide cards already visible when arriving at a route
    scan(allTargets(), false);

    // After the initial mount settles, dynamic client DOM swaps (filter chips / sort) still ripple softly
    const mountGraceUntil = performance.now() + 260;

    let mutRaf = 0;
    const mo = new MutationObserver(() => {
      if (mutRaf) return;
      mutRaf = requestAnimationFrame(() => {
        mutRaf = 0;
        const isUserFilterUpdate = performance.now() >= mountGraceUntil;
        scan(allTargets(), isUserFilterUpdate);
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

    let scrollRaf = 0;
    const sweepVisible = () => {
      if (scrollRaf) return;
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = 0;
        updateProgress();
        const targets = allTargets();
        scan(targets, false);
        const vh = window.innerHeight;
        const stuck = targets.filter((el) => {
          if (el.dataset.reveal !== "hidden") return false;
          const r = el.getBoundingClientRect();
          return r.bottom > 0 && r.top < vh * 0.99;
        });
        if (stuck.length > 0) {
          stuck.forEach((el) => io.unobserve(el));
          if (performance.now() < mountGraceUntil && revisited) {
            stuck.forEach(revealInstantly);
            clearInstantNextFrame(stuck, rafIds);
          } else {
            revealBatch(stuck, 40, 160);
          }
        }
      });
    };

    window.addEventListener("scroll", sweepVisible, { passive: true });
    window.addEventListener("resize", sweepVisible, { passive: true });
    const safetyTimer = window.setTimeout(sweepVisible, 600);

    return () => {
      markPathVisited(pathname);
      io.disconnect();
      mo.disconnect();
      rafIds.forEach((id) => cancelAnimationFrame(id));
      if (mutRaf) cancelAnimationFrame(mutRaf);
      if (scrollRaf) cancelAnimationFrame(scrollRaf);
      window.clearTimeout(safetyTimer);
      window.removeEventListener("scroll", sweepVisible);
      window.removeEventListener("resize", sweepVisible);
    };
  }, [pathname]);

  return null;
}
