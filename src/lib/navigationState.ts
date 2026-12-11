"use client";

export type NavigationKind = "initial" | "push" | "pop";

export interface NavigationState {
  kind: NavigationKind;
  /** True on Back/Forward history navigation or when returning to a route already seen this session. */
  revisited: boolean;
}

const savedPositions = new Map<string, number>();
const maxScrollPositions = new Map<string, number>();
const visitedPaths = new Set<string>();

let initialized = false;
let pendingPop = false;
let saveLockUntil = 0;
let activePath = "";
let activeState: NavigationState = { kind: "initial", revisited: false };
let scrollRaf = 0;

export function normalizePath(path: string) {
  if (!path) return "/";
  return path.endsWith("/") ? path : `${path}/`;
}

function currentPath() {
  if (typeof window === "undefined") return "/";
  return normalizePath(window.location.pathname);
}

function recordScroll(path: string, y: number) {
  const key = normalizePath(path);
  savedPositions.set(key, y);
  const prevMax = maxScrollPositions.get(key) ?? 0;
  if (y > prevMax) {
    maxScrollPositions.set(key, y);
  }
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

export function getMaxScroll(path: string): number {
  return maxScrollPositions.get(normalizePath(path)) ?? 0;
}

export function isReturningByPop(path: string): boolean {
  if (typeof window === "undefined" || !initialized) return false;
  const key = normalizePath(path);
  return pendingPop || (activePath === key && activeState.kind === "pop");
}

export function markPathVisited(path: string) {
  if (typeof window === "undefined") return;
  visitedPaths.add(normalizePath(path));
}

/**
 * Installs lightweight singleton listeners once (no `unload` handler so bfcache stays intact).
 * Captures `popstate` and link clicks BEFORE React commits so Back/Forward gestures (including
 * mobile edge swipe-back) and returns to already-visited routes render immediately with zero
 * reload-like fade replays or overwritten scroll coordinates.
 */
export function initNavigationTracker() {
  if (typeof window === "undefined" || initialized) return;
  initialized = true;
  activePath = currentPath();
  activeState = { kind: "initial", revisited: false };
  recordScroll(activePath, window.scrollY);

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
        recordScroll(p, window.scrollY);
      }
    });
  };

  const onPopState = () => {
    cancelQueuedScrollSave();
    pendingPop = true;
    saveLockUntil = performance.now() + 350;
    document.documentElement.dataset.nav = "revisit";
  };

  const onPageShow = (e: PageTransitionEvent) => {
    if (e.persisted) {
      document.documentElement.dataset.nav = "revisit";
    }
  };

  // Avoid double-flashing when iOS Safari / Android Chrome already rendered an interactive edge-swipe transition
  const onPageReveal = (e: Event) => {
    const evt = e as Event & {
      viewTransition?: { skipTransition: () => void };
      hasUAVisualTransition?: boolean;
    };
    if (evt.viewTransition && evt.hasUAVisualTransition) {
      evt.viewTransition.skipTransition();
      document.documentElement.dataset.nav = "revisit";
    }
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
      cancelQueuedScrollSave();
      recordScroll(cur, window.scrollY);
      visitedPaths.add(cur);
      pendingPop = false;
      saveLockUntil = performance.now() + 350;
      if (visitedPaths.has(next)) {
        document.documentElement.dataset.nav = "revisit";
      } else {
        delete document.documentElement.dataset.nav;
      }
    } catch {
      // Ignore malformed hrefs
    }
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("wheel", onUserScrollIntent, { passive: true });
  window.addEventListener("touchstart", onUserScrollIntent, { passive: true });
  window.addEventListener("keydown", onUserScrollIntent, { passive: true });
  window.addEventListener("popstate", onPopState, { capture: true });
  window.addEventListener("pageshow", onPageShow);
  window.addEventListener("pagereveal", onPageReveal);
  document.addEventListener("click", onClickCapture, { capture: true });
}

/**
 * Resolves and latches the navigation kind for the active `pathname` commit.
 * Safe to invoke multiple times per route transition in any layout-effect order.
 */
export function resolveNavigationState(pathname: string): NavigationState {
  if (typeof window === "undefined") return { kind: "initial", revisited: false };
  initNavigationTracker();

  const normalized = normalizePath(pathname);
  if (normalized !== activePath) {
    visitedPaths.add(activePath);
    const kind: NavigationKind = pendingPop ? "pop" : "push";
    const revisited = kind === "pop" || visitedPaths.has(normalized);
    activeState = { kind, revisited };
    activePath = normalized;
    pendingPop = false;

    if (revisited) {
      document.documentElement.dataset.nav = "revisit";
    } else {
      delete document.documentElement.dataset.nav;
    }
  } else if (pendingPop) {
    activeState = { kind: "pop", revisited: true };
    pendingPop = false;
    document.documentElement.dataset.nav = "revisit";
  }

  return activeState;
}
