"use client";

import { useEffect, useState } from "react";
import { Clock, MapPin, Sun, Waves } from "lucide-react";
import { business } from "@/data/business";
import { minutesOf, nowInColombo } from "@/lib/datetime";
import { cn } from "@/lib/utils";

/**
 * Live ambient Weligama Bay strip — displays the real Asia/Colombo time and
 * whether the beach rack is currently within opening hours (no fabricated weather API claims).
 */
export function OceanPulse({ compact = false, light = false, className }: { compact?: boolean; light?: boolean; className?: string }) {
  const [clock, setClock] = useState<{ time: string; open: boolean } | null>(null);

  useEffect(() => {
    const update = () => {
      const now = nowInColombo();
      const mins = minutesOf(now.time);
      const isOpen = mins >= minutesOf(business.hours.open) && mins < minutesOf(business.hours.close);
      setClock({ time: now.time, open: isOpen });
    };
    update();
    const id = setInterval(update, 30_000);
    return () => clearInterval(id);
  }, []);

  if (compact) {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.7rem] font-semibold",
          light ? "bg-white/12 text-white/90 ring-1 ring-white/20" : "bg-ocean/8 text-ocean ring-1 ring-ocean/10",
          className,
        )}
      >
        <span aria-hidden="true" className="relative inline-flex h-2 w-2 shrink-0">
          <span
            className={cn(
              "live-pulse-ring absolute inset-0 rounded-full",
              clock?.open ? "bg-emerald-400" : "bg-amber-400",
            )}
          />
          <span
            className={cn(
              "relative h-2 w-2 rounded-full",
              clock?.open ? "bg-emerald-400 shadow-[0_0_8px_#34d399]" : "bg-amber-400",
            )}
          />
        </span>
        <span>
          {clock
            ? `${clock.open ? "Open now" : `Opens ${business.hours.open}`} · ${clock.time} LK`
            : `Daily ${business.hours.open}–${business.hours.close}`}
        </span>
      </span>
    );
  }

  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-center gap-x-5 gap-y-2 rounded-full px-5 py-2.5 text-xs font-semibold sm:text-sm",
        light
          ? "border border-white/20 bg-ocean-950/45 text-white/90 backdrop-blur-md"
          : "bg-white/90 text-ocean shadow-soft ring-1 ring-ocean/8 backdrop-blur-md",
        className,
      )}
    >
      <span className="inline-flex items-center gap-2">
        <span aria-hidden="true" className="relative inline-flex h-2 w-2 shrink-0">
          <span
            className={cn(
              "live-pulse-ring absolute inset-0 rounded-full",
              clock?.open ? "bg-emerald-400" : "bg-sunset",
            )}
          />
          <span
            className={cn(
              "relative h-2 w-2 rounded-full",
              clock?.open ? "bg-emerald-400 shadow-[0_0_10px_#34d399]" : "bg-sunset",
            )}
          />
        </span>
        <span>{clock ? (clock.open ? "Open on the beach" : `Opens ${business.hours.open} AM`) : business.hours.display}</span>
      </span>
      <span aria-hidden="true" className="hidden opacity-30 sm:inline">|</span>
      <span className="inline-flex items-center gap-1.5">
        <Clock className="h-3.5 w-3.5 text-sunset" aria-hidden="true" />
        <span>{clock ? `${clock.time} Sri Lanka time` : "Asia/Colombo (UTC+5:30)"}</span>
      </span>
      <span aria-hidden="true" className="hidden opacity-30 md:inline">|</span>
      <span className="hidden items-center gap-1.5 md:inline-flex">
        <Waves className="h-3.5 w-3.5 text-teal-400" aria-hidden="true" />
        <span>Gentle sandy-bottom bay</span>
      </span>
      <span aria-hidden="true" className="hidden opacity-30 lg:inline">|</span>
      <span className="hidden items-center gap-1.5 lg:inline-flex">
        <Sun className="h-3.5 w-3.5 text-sunset" aria-hidden="true" />
        <span>Warm tropical water year-round</span>
      </span>
      <span className="sr-only">
        <MapPin className="inline h-3 w-3" /> Weligama, Southern Province, Sri Lanka
      </span>
    </div>
  );
}
