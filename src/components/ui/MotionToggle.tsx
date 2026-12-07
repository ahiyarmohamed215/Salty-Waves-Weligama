"use client";

import { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";

const EVENT = "sw:motion-change";

export function isGlobalMotionPaused(): boolean {
  if (typeof document === "undefined") return false;
  return document.documentElement.dataset.motion === "paused";
}

export function setGlobalMotionPaused(paused: boolean) {
  if (typeof document === "undefined") return;
  if (paused) document.documentElement.dataset.motion = "paused";
  else delete document.documentElement.dataset.motion;
  window.dispatchEvent(new CustomEvent(EVENT, { detail: paused }));
}

export function useGlobalMotionPaused(): [boolean, () => void] {
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    setPaused(isGlobalMotionPaused());
    const onChange = () => setPaused(isGlobalMotionPaused());
    window.addEventListener(EVENT, onChange);
    return () => window.removeEventListener(EVENT, onChange);
  }, []);

  const toggle = () => setGlobalMotionPaused(!isGlobalMotionPaused());
  return [paused, toggle];
}

/**
 * Compact Pause / Play button for ambient wave motion across the site (WCAG 2.2.2).
 * Note: does not set aria-pressed because the accessible label changes between Pause and Play.
 */
export function MotionToggle({ light, className, label = false }: { light?: boolean; className?: string; label?: boolean }) {
  const [paused, toggle] = useGlobalMotionPaused();
  const [prefersReduced, setPrefersReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPrefersReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  if (prefersReduced) return null;

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={paused ? "Play ocean wave animations" : "Pause ocean wave animations"}
      title={paused ? "Play waves" : "Pause waves"}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 rounded-full transition-colors",
        label ? "px-3.5 py-2 text-xs font-semibold" : "h-9 w-9",
        light
          ? "border border-white/25 bg-ocean-950/45 text-white/90 backdrop-blur-md hover:bg-ocean-950/75"
          : "border border-ocean/15 bg-white/85 text-ocean hover:bg-sand",
        className,
      )}
    >
      {paused ? <Play className="h-3.5 w-3.5" aria-hidden="true" /> : <Pause className="h-3.5 w-3.5" aria-hidden="true" />}
      {label && <span>{paused ? "Play waves" : "Pause waves"}</span>}
    </button>
  );
}
