import { cn } from "@/lib/utils";

/**
 * Official Salty Waves Weligama circular hand-drawn emblem paired with the wordmark.
 * Uses transparent white-ink PNG on dark backgrounds and ocean-ink (#123C40) on light surfaces.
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
  const imgSize = size === "lg" ? "h-14 w-14 sm:h-16 sm:w-16" : "h-10 w-10 sm:h-12 sm:w-12";
  const px = size === "lg" ? 64 : 48;

  return (
    <span className={cn("inline-flex items-center gap-2.5 sm:gap-3", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={light ? "/logo/logo-white.png" : "/logo/logo-ocean.png"}
        alt=""
        aria-hidden="true"
        width={px}
        height={px}
        decoding="async"
        className={cn(imgSize, "shrink-0 object-contain drop-shadow-[0_2px_6px_rgb(10_36_39/0.18)]")}
      />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-display font-bold tracking-tight",
            size === "lg" ? "text-2xl" : "text-lg sm:text-xl",
            light ? "text-white" : "text-ocean",
          )}
        >
          SALTY WAVES
        </span>
        <span
          className={cn(
            "font-bold uppercase",
            size === "lg"
              ? "mt-0.5 text-[0.65rem] tracking-[0.34em]"
              : "text-[0.55rem] tracking-[0.26em] sm:text-[0.6rem] sm:tracking-[0.32em]",
            light ? "text-teal-200" : "text-teal",
          )}
        >
          Weligama · Sri Lanka
        </span>
      </span>
    </span>
  );
}
