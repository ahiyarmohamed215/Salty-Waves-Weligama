import { cn } from "@/lib/utils";

export function Logo({ light, className }: { light?: boolean; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <svg viewBox="0 0 40 40" className="h-9 w-9 shrink-0" aria-hidden="true">
        <circle cx="20" cy="20" r="19" fill={light ? "#ffffff" : "#123C40"} />
        <circle cx="27" cy="13" r="5" fill="#EE7845" />
        <path
          d="M4 25c4-1 6-6 11-6s6 6 11 6 7-3 10-4v6.5A19 19 0 0 1 4.6 27.5Z"
          fill={light ? "#237F83" : "#3FA6AA"}
        />
        <path
          d="M5 30c3.5-.6 6-3 9.5-3s6 3 10 3 7-2.4 10-3.2A19 19 0 0 1 6.6 32Z"
          fill={light ? "#123C40" : "#F5EFDF"}
          opacity=".9"
        />
      </svg>
      <span className="flex flex-col leading-none">
        <span className={cn("font-display text-lg font-bold tracking-tight sm:text-xl", light ? "text-white" : "text-ocean")}>
          SALTY WAVES
        </span>
        <span className={cn("text-[0.55rem] font-bold uppercase tracking-[0.26em] sm:text-[0.6rem] sm:tracking-[0.32em]", light ? "text-teal-200" : "text-teal")}>
          Weligama · Sri Lanka
        </span>
      </span>
    </span>
  );
}
