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
  if (els.length <= 1) return els;
  const rects = new Map(els.map((el) => [el, el.getBoundingClientRect()]));
  return els.sort((a, b) => {
    const ra = rects.get(a)!;
    const rb = rects.get(b)!;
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
 * Lightweight IntersectionObserver reveal orchestrator:
 * - Elements already in view (or previously scrolled past on revisits/Back) paint immediately.
 * - Tracks only pending off-screen elements in a Set instead of querying the whole DOM on scroll,
 *   keeping scrolling free of layout reflows.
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
    const scrollYNow = window.scrollY;
    const expectedScrollY = isPop ? (getSavedScroll(pathname) ?? scrollYNow) : scrollYNow;
    const vhInit = window.innerHeight;
    const seenCutoffDocY = revisited
      ? Math.max(expectedScrollY, getMaxScroll(pathname)) + vhInit * 1.15
      : expectedScrollY + vhInit * 0.98;

    const rafIds: number[] = [];
    const pendingHidden = new Set<HTMLElement>();

    const footerInstant: HTMLElement[] = [];
    document.querySelectorAll<HTMLElement>("footer .reveal").forEach((el) => {
      const docTop = el.getBoundingClientRect().top + scrollYNow;
      if (docTop >= seenCutoffDocY && !revisited) {
        delete el.dataset.reveal;
        delete el.dataset.revealInstant;
      } else if (docTop < seenCutoffDocY) {
        revealInstantly(el);
        footerInstant.push(el);
      }
    });
    clearInstantNextFrame(footerInstant, rafIds);

    const progressBar = document.querySelector<HTMLElement>(".scroll-wave-bar");
    const needsProgressFallback =
      Boolean(progressBar) && (typeof CSS === "undefined" || !CSS.supports("animation-timeline", "scroll()"));
    const updateProgress = () => {
      if (!needsProgressFallback || !progressBar) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0;
      progressBar.style.transform = `scaleX(${ratio})`;
    };

    const io = new IntersectionObserver(
      (entries) => {
        const entering: HTMLElement[] = [];
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const el = entry.target as HTMLElement;
            io.unobserve(el);
            pendingHidden.delete(el);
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
      const curY = window.scrollY;
      const cutoff = Math.max(seenCutoffDocY, curY + vh * 0.98);
      const inViewAnimate: HTMLElement[] = [];
      const instantEls: HTMLElement[] = [];

      // Batch all reads before writing data attributes to prevent layout thrashing
      const measurements: { el: HTMLElement; top: number; bottom: number; width: number; height: number }[] = [];
      for (const el of elements) {
        if (el.dataset.reveal === "visible" || el.dataset.reveal === "hidden") continue;
        const rect = el.getBoundingClientRect();
        if (rect.height === 0 && rect.width === 0) continue;
        measurements.push({ el, top: rect.top, bottom: rect.bottom, width: rect.width, height: rect.height });
      }

      for (const { el, top, bottom } of measurements) {
        const docTop = top + curY;
        const visibleInCutoff = animateInView ? top < vh * 0.98 : docTop < cutoff;

        if (bottom <= 0 || (visibleInCutoff && !animateInView)) {
          revealInstantly(el);
          instantEls.push(el);
        } else if (visibleInCutoff) {
          el.dataset.reveal = "hidden";
          inViewAnimate.push(el);
        } else {
          el.dataset.reveal = "hidden";
          pendingHidden.add(el);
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

    scan(allTargets(), false);
    updateProgress();

    const mountGraceUntil = performance.now() + 260;

    let mutRaf = 0;
    const mo = new MutationObserver((mutations) => {
      let hasElements = false;
      for (const m of mutations) {
        if (m.addedNodes.length > 0) {
          hasElements = true;
          break;
        }
      }
      if (!hasElements || mutRaf) return;
      mutRaf = requestAnimationFrame(() => {
        mutRaf = 0;
        scan(allTargets(), performance.now() >= mountGraceUntil);
      });
    });
    const main = document.querySelector("main");
    if (main) {
      mo.observe(main, { childList: true, subtree: true });
    }

    // Only listen to scroll when progress fallback is actually needed
    let scrollRaf = 0;
    const onScroll = () => {
      if (scrollRaf) return;
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = 0;
        updateProgress();
      });
    };

    if (needsProgressFallback) {
      window.addEventListener("scroll", onScroll, { passive: true });
    }

    // One-shot safety check for any pending element already inside the viewport on resize
    const onResize = () => {
      updateProgress();
      if (pendingHidden.size === 0) return;
      const vh = window.innerHeight;
      const visible: HTMLElement[] = [];
      pendingHidden.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.bottom > 0 && r.top < vh * 0.99) {
          visible.push(el);
        }
      });
      if (visible.length > 0) {
        visible.forEach((el) => {
          pendingHidden.delete(el);
          io.unobserve(el);
        });
        revealBatch(visible, 40, 160);
      }
    };
    window.addEventListener("resize", onResize, { passive: true });
    const safetyTimer = window.setTimeout(onResize, 650);

    return () => {
      markPathVisited(pathname);
      io.disconnect();
      mo.disconnect();
      pendingHidden.clear();
      rafIds.forEach((id) => cancelAnimationFrame(id));
      if (mutRaf) cancelAnimationFrame(mutRaf);
      if (scrollRaf) cancelAnimationFrame(scrollRaf);
      window.clearTimeout(safetyTimer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [pathname]);

  return null;
}
