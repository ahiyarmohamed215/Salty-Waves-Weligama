import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { SHOW_PLACEHOLDER_NOTICES } from "@/data/business";

export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("mx-auto w-full max-w-7xl px-4 sm:px-8", className)}>{children}</div>;
}

export function Eyebrow({
  children,
  light,
  hero,
}: {
  children: ReactNode;
  light?: boolean;
  hero?: boolean;
}) {
  return (
    <p
      className={cn(
        "mb-4 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em]",
        light ? "text-teal-200" : "text-teal",
      )}
    >
      <span
        aria-hidden="true"
        className={cn("h-px w-8", hero ? "hero-line-draw" : "eyebrow-line", light ? "bg-teal-200" : "bg-teal")}
      />
      {children}
    </p>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  intro,
  light,
  center,
  className,
  as: As = "h2",
}: {
  eyebrow?: string;
  title: ReactNode;
  intro?: ReactNode;
  light?: boolean;
  center?: boolean;
  className?: string;
  as?: "h1" | "h2";
}) {
  return (
    <div className={cn("reveal reveal-heading max-w-3xl", center && "mx-auto text-center", className)}>
      {eyebrow && <Eyebrow light={light}>{eyebrow}</Eyebrow>}
      <As
        className={cn(
          "text-3xl font-bold leading-[1.04] sm:text-5xl lg:text-6xl",
          light ? "text-white" : "text-ocean",
        )}
      >
        {title}
      </As>
      {intro && (
        <p className={cn("mt-4 text-base leading-relaxed sm:mt-5 sm:text-lg", light ? "text-white/80" : "text-ink/70")}>
          {intro}
        </p>
      )}
    </div>
  );
}

/** Visible notice for owner-unapproved content. Disappears when SHOW_PLACEHOLDER_NOTICES = false. */
export function PlaceholderBadge({ label = "Placeholder — owner to confirm", className }: { label?: string; className?: string }) {
  if (!SHOW_PLACEHOLDER_NOTICES) return null;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border border-dashed border-sunset/60 bg-sunset/10 px-2.5 py-0.5 text-[0.7rem] font-semibold text-sunset-600",
        className,
      )}
    >
      {label}
    </span>
  );
}
