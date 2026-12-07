import { cn } from "@/lib/utils";

/**
 * Lightweight swaying coconut palm frond silhouette framing heroes & CTA bands
 * to bring Sri Lanka's down-south Weligama coastal atmosphere to every page.
 */
export function PalmDecor({
  side = "right",
  className,
}: {
  side?: "left" | "right";
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 260 280"
      fill="currentColor"
      className={cn(
        "pointer-events-none select-none",
        side === "right" ? "palm-sway" : "palm-sway-left -scale-x-100",
        className,
      )}
    >
      {/* curved palm trunk */}
      <path d="M248 280c-14-66-34-126-74-184l11-6c44 58 66 122 80 190h-17Z" />
      {/* graceful fronds radiating from crown (176, 92) */}
      <path d="M176 92c-38-36-92-48-146-32 48 6 98 18 140 42l6-10Z" />
      <path d="M176 92c-54-10-108 8-148 48 48-20 96-30 146-34l2-14Z" />
      <path d="M178 96c-46 22-82 62-96 114 26-44 60-78 104-102l-8-12Z" />
      <path d="M176 90c-16-44-48-76-94-90 36 26 62 56 80 96l14-6Z" />
      <path d="M182 88c14-42 42-68 78-80-28 24-48 50-62 86l-16-6Z" />
      <path d="M186 96c26-14 52-14 74-2-22 2-46 6-68 16l-6-14Z" />
      {/* subtle coconuts */}
      <circle cx="172" cy="103" r="6" />
      <circle cx="182" cy="106" r="5.5" />
    </svg>
  );
}
