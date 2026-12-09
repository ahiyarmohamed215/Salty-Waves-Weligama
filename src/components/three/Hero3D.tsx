"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const OceanScene = dynamic(() => import("./OceanScene"), { ssr: false });

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * Interactive 3D ocean hero. The optimised photo renders immediately (fast LCP, no-JS and
 * no-WebGL fallback); the WebGL scene fades in on top once ready.
 * - prefers-reduced-motion: renders a single still 3D frame (no animation).
 * - Pauses rendering automatically when scrolled out of view or the tab is hidden.
 */
export function Hero3D({ poster, posterAlt }: { poster: string; posterAlt: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(true);
  const [animate, setAnimate] = useState(true);
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    setEnabled(hasWebGL());
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sm = window.matchMedia("(max-width: 767px)");
    const sync = () => {
      setAnimate(!rm.matches);
      setCompact(sm.matches);
    };
    sync();
    rm.addEventListener("change", sync);
    sm.addEventListener("change", sync);

    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0 });
    if (ref.current) io.observe(ref.current);
    const onVis = () => setVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVis);
    return () => {
      rm.removeEventListener("change", sync);
      sm.removeEventListener("change", sync);
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return (
    <div ref={ref} className="absolute inset-0 -z-10 bg-ocean">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={poster}
        alt={posterAlt}
        fetchPriority="high"
        decoding="async"
        className={cn(
          "absolute inset-0 h-full w-full object-cover transition-opacity duration-1000",
          ready ? "opacity-0" : "opacity-100",
        )}
      />
      {enabled && (
        <div className={cn("absolute inset-0 transition-opacity duration-1000", ready ? "opacity-100" : "opacity-0")}>
          <OceanScene animate={animate} running={visible} compact={compact} onReady={() => setReady(true)} />
        </div>
      )}
    </div>
  );
}
