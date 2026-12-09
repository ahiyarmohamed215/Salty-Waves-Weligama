import { cn } from "@/lib/utils";

/**
 * Official Salty Waves Weligama circular monochrome emblem paired with the wordmark.
 * The circular badge always keeps its crisp solid white background with true black ink
 * across every page and surface; `light` controls only the accompanying wordmark contrast.
 */
export function Logo({
  light,
  size = "md",
  className,
}: {
  light?: boolean;
  size?: "md" | "lg";
  className?: string;
}) {
  const imgSize = size === "lg" ? "h-14 w-14 p-[3px] sm:h-16 sm:w-16" : "h-10 w-10 p-[2px] sm:h-12 sm:w-12";
  const px = size === "lg" ? 64 : 48;

  return (
    <span className={cn("inline-flex items-center gap-2.5 sm:gap-3", className)}>
      <span
        aria-hidden="true"
        className={cn(
          imgSize,
          "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-white ring-1 transition-[box-shadow,border-color] duration-300 ease-out motion-reduce:transition-none",
          light
            ? "shadow-[0_4px_14px_rgb(9_11_13/0.32)] ring-white/90"
            : "shadow-[0_2px_8px_rgb(9_11_13/0.12)] ring-ocean/10",
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/logo/logo-badge.png"
          alt=""
          width={px}
          height={px}
          decoding="async"
          className="h-full w-full rounded-full object-contain"
        />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-display font-bold tracking-tight transition-colors duration-300 ease-out motion-reduce:transition-none",
            size === "lg" ? "text-2xl" : "text-lg sm:text-xl",
            light ? "text-white" : "text-ocean",
          )}
        >
          SALTY WAVES
        </span>
        <span
          className={cn(
            "font-bold uppercase transition-colors duration-300 ease-out motion-reduce:transition-none",
            size === "lg"
              ? "mt-0.5 text-[0.65rem] tracking-[0.34em]"
              : "text-[0.55rem] tracking-[0.26em] sm:text-[0.6rem] sm:tracking-[0.32em]",
            light ? "text-white/75" : "text-ink/55",
          )}
        >
          Weligama · Sri Lanka
        </span>
      </span>
    </span>
  );
}
