"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const SELECTOR = "main .reveal, footer .reveal";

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

/**
 * Progressive-enhancement viewport reveal orchestrator.
 * - Elements render visible in static HTML; JS only primes elements below/entering the fold.
 * - Cascades sibling elements in visual top-to-bottom, left-to-right waves per entry batch.
 * - Re-scans on client-side route transitions and DOM mutations (e.g. catalogue/gallery filters).
 * - Respects prefers-reduced-motion: reduce and guarantees nothing stays hidden after fast scroll.
 */
export function MotionOrchestrator() {
  const pathname = usePathname();

  useEffect(() => {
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

    // Re-arm footer reveals below the viewport when navigating to another page
    const vhInit = window.innerHeight;
    document.querySelectorAll<HTMLElement>("footer .reveal").forEach((el) => {
      if (el.getBoundingClientRect().top >= vhInit) {
        delete el.dataset.reveal;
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

    const scan = (elements: HTMLElement[]) => {
      const vh = window.innerHeight;
      const inViewNow: HTMLElement[] = [];

      for (const el of elements) {
        if (el.dataset.reveal === "visible" || el.dataset.reveal === "hidden") continue;
        const rect = el.getBoundingClientRect();
        if (rect.height === 0 && rect.width === 0) continue;

        if (rect.bottom <= 0) {
          el.dataset.reveal = "visible";
        } else if (rect.top < vh * 0.96) {
          el.dataset.reveal = "hidden";
          inViewNow.push(el);
        } else {
          el.dataset.reveal = "hidden";
          io.observe(el);
        }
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

    scan(allTargets());

    // Sweep for newly rendered cards when filters or tabs swap DOM nodes
    let mutRaf = 0;
    const mo = new MutationObserver(() => {
      if (mutRaf) return;
      mutRaf = requestAnimationFrame(() => {
        mutRaf = 0;
        scan(allTargets());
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
        scan(targets);
        const vh = window.innerHeight;
        const stuck = targets.filter((el) => {
          if (el.dataset.reveal !== "hidden") return false;
          const r = el.getBoundingClientRect();
          return r.bottom > 0 && r.top < vh * 0.98;
        });
        if (stuck.length > 0) {
          stuck.forEach((el) => io.unobserve(el));
          revealBatch(stuck, 60, 320);
        }
      });
    };

    window.addEventListener("scroll", sweepVisible, { passive: true });
    window.addEventListener("resize", sweepVisible, { passive: true });
    const hydrateTimer = window.setTimeout(() => scan(allTargets()), 180);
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
