import { cn } from "@/lib/utils";

/**
 * Multi-layered animated ocean swell divider.
 * Use `overlay="bottom"` / `overlay="top"` when anchoring inside a `relative` hero or footer
 * so no conflicting `relative` + `absolute` utilities collide in Tailwind v4.
 */
export function WaveDivider({
  fillClass = "text-sand-50",
  midClass = "text-teal/30",
  backClass = "text-teal-400/20",
  bgClass,
  flip = false,
  overlay,
  heightClass = "h-14 sm:h-20 lg:h-24",
  className,
}: {
  /** Foreground wave colour (should match the next section below). */
  fillClass?: string;
  /** Middle counter-drifting translucent sea-wave colour. */
  midClass?: string;
  /** Back horizon swell colour. */
  backClass?: string;
  /** Optional wrapper background (matches the section above when used standalone). */
  bgClass?: string;
  /** Flip vertically to use as a top edge wave. */
  flip?: boolean;
  /** Anchor flush to the top or bottom of a parent `relative` container. */
  overlay?: "bottom" | "top";
  heightClass?: string;
  className?: string;
}) {
  const pos =
    overlay === "bottom"
      ? "absolute inset-x-0 -bottom-px"
      : overlay === "top"
        ? "absolute inset-x-0 -top-px"
        : "relative";

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none w-full overflow-hidden",
        heightClass,
        pos,
        bgClass,
        flip && "rotate-180",
        className,
      )}
    >
      {/* Back slow swell */}
      <svg
        viewBox="0 0 2880 120"
        preserveAspectRatio="none"
        className={cn("wave-drift-slow absolute bottom-2 left-0 h-[85%] w-[200%]", backClass)}
      >
        <path
          fill="currentColor"
          d="M0 58c180-36 360-36 540 0s360 36 540 0 360-36 540 0 360 36 540 0 360-36 540 0 180 18 180 18v44H0Z"
        />
      </svg>

      {/* Mid counter-rolling turquoise wave */}
      <svg
        viewBox="0 0 2880 120"
        preserveAspectRatio="none"
        className={cn("wave-drift-reverse absolute bottom-1 left-0 h-[78%] w-[200%]", midClass)}
      >
        <path
          fill="currentColor"
          d="M0 64c240 38 480-38 720 0s480 38 720 0 480-38 720 0 480 38 720 0v56H0Z"
        />
      </svg>

      {/* Foreground lapping shore wave */}
      <svg
        viewBox="0 0 2880 120"
        preserveAspectRatio="none"
        className={cn("wave-drift wave-bob absolute -bottom-1 left-0 h-[72%] w-[200%]", fillClass)}
      >
        <path
          fill="currentColor"
          d="M0 72c180 26 360-24 540-4s360 34 540 8 360-30 540-4 360 30 540 4 360-26 540-4 180 10 180 10v40H0Z"
        />
      </svg>
    </div>
  );
}
