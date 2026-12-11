"use client";

export type NavigationKind = "initial" | "push" | "pop";

const savedPositions = new Map<string, number>();

let initialized = false;
let pendingPop = false;
let saveLockUntil = 0;
let activePath = "";
let activeKind: NavigationKind = "initial";
let scrollRaf = 0;

export function normalizePath(path: string) {
  if (!path) return "/";
  return path.endsWith("/") ? path : `${path}/`;
}

function currentPath() {
  if (typeof window === "undefined") return "/";
  return normalizePath(window.location.pathname);
}

function cancelQueuedScrollSave() {
  if (scrollRaf) {
    cancelAnimationFrame(scrollRaf);
    scrollRaf = 0;
  }
}

export function getSavedScroll(path: string): number | undefined {
  return savedPositions.get(normalizePath(path));
}

/**
 * Installs lightweight singleton listeners once (no `unload` handler so bfcache stays intact).
 * Captures `popstate` before React commits so Back/Forward returns restore cleanly without
 * wiping saved scroll coordinates or replaying reload-like entrance flashes.
 */
export function initNavigationTracker() {
  if (typeof window === "undefined" || initialized) return;
  initialized = true;
  activePath = currentPath();
  activeKind = "initial";

  const onUserScrollIntent = () => {
    if (!pendingPop) {
      saveLockUntil = 0;
    }
  };

  const onScroll = () => {
    if (scrollRaf || pendingPop || performance.now() < saveLockUntil) return;
    scrollRaf = requestAnimationFrame(() => {
      scrollRaf = 0;
      if (pendingPop || performance.now() < saveLockUntil) return;
      const p = currentPath();
      if (p === activePath) {
        savedPositions.set(p, window.scrollY);
      }
    });
  };

  const onPopState = () => {
    cancelQueuedScrollSave();
    pendingPop = true;
    saveLockUntil = performance.now() + 300;
    document.documentElement.dataset.nav = "pop";
  };

  const onClickCapture = (e: MouseEvent) => {
    const target = e.target as Element | null;
    const link = target?.closest("a[href]") as HTMLAnchorElement | null;
    if (!link) return;
    if (link.target && link.target !== "_self") return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    try {
      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      const next = normalizePath(url.pathname);
      const cur = currentPath();
      if (next === cur) return;
      // Snapshot pre-navigation scroll position and lock briefly so framework scroll-to-top
      // cannot overwrite the outgoing route's saved offset with 0.
      cancelQueuedScrollSave();
      savedPositions.set(cur, window.scrollY);
      pendingPop = false;
      saveLockUntil = performance.now() + 300;
      delete document.documentElement.dataset.nav;
    } catch {
      // Ignore malformed hrefs
    }
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("wheel", onUserScrollIntent, { passive: true });
  window.addEventListener("touchstart", onUserScrollIntent, { passive: true });
  window.addEventListener("keydown", onUserScrollIntent, { passive: true });
  window.addEventListener("popstate", onPopState, { capture: true });
  document.addEventListener("click", onClickCapture, { capture: true });
}

/**
 * Resolves (and latches for the active `pathname` commit) whether this view arrived via
 * initial load, a forward navigation (`push`), or browser Back/Forward (`pop`).
 * Safe to invoke from render (`PageTransition`) and layout effects in any order.
 */
export function resolveNavigationKind(pathname: string): NavigationKind {
  if (typeof window === "undefined") return "initial";
  initNavigationTracker();

  const normalized = normalizePath(pathname);
  if (normalized !== activePath) {
    activeKind = pendingPop ? "pop" : "push";
    activePath = normalized;
    pendingPop = false;

    if (activeKind === "pop") {
      document.documentElement.dataset.nav = "pop";
    } else {
      delete document.documentElement.dataset.nav;
    }
  } else if (pendingPop) {
    activeKind = "pop";
    pendingPop = false;
    document.documentElement.dataset.nav = "pop";
  }

  return activeKind;
}
