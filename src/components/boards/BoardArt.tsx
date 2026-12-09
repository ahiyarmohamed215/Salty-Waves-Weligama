import type { BoardArtStyle, BoardCategory } from "@/types/board";

/**
 * Illustrated surfboard (SVG). Used until real board photographs are supplied.
 * Shape changes per category so the catalogue reads clearly at a glance.
 */
const outlines: Record<BoardCategory, string> = {
  // viewBox 0 0 120 400 — nose at top
  softboard:
    "M60 8 C92 22 108 80 110 160 C112 250 106 330 92 372 C84 390 72 394 60 394 C48 394 36 390 28 372 C14 330 8 250 10 160 C12 80 28 22 60 8 Z",
  longboard:
    "M60 6 C88 14 104 60 106 150 C108 250 104 330 94 372 C88 390 76 396 60 396 C44 396 32 390 26 372 C16 330 12 250 14 150 C16 60 32 14 60 6 Z",
  midlength:
    "M60 14 C86 34 102 96 104 176 C106 262 98 334 86 370 C80 386 70 392 60 392 C50 392 40 386 34 370 C22 334 14 262 16 176 C18 96 34 34 60 14 Z",
  shortboard:
    "M60 20 C80 60 94 130 96 200 C98 280 90 340 78 372 L60 386 L42 372 C30 340 22 280 24 200 C26 130 40 60 60 20 Z",
  fish:
    "M60 30 C88 60 104 130 104 210 C104 290 98 344 88 380 L70 362 L60 352 L50 362 L32 380 C22 344 16 290 16 210 C16 130 32 60 60 30 Z",
};

export function BoardArt({
  category,
  art,
  className,
  title,
}: {
  category: BoardCategory;
  art: BoardArtStyle;
  className?: string;
  title?: string;
}) {
  const id = `${category}-${art.deck.replace("#", "")}-${art.stripe.replace("#", "")}`;
  const d = outlines[category];
  return (
    <svg
      viewBox="0 0 120 400"
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <defs>
        <linearGradient id={`g-${id}`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor={art.deck} stopOpacity="0.82" />
          <stop offset="0.45" stopColor={art.deck} />
          <stop offset="1" stopColor={art.deck} stopOpacity="0.7" />
        </linearGradient>
        <linearGradient id={`s-${id}`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="white" stopOpacity="0.55" />
          <stop offset="0.4" stopColor="white" stopOpacity="0" />
        </linearGradient>
        <clipPath id={`c-${id}`}>
          <path d={d} />
        </clipPath>
      </defs>
      {/* shadow */}
      <ellipse cx="60" cy="396" rx="40" ry="4" fill="#090B0D" opacity="0.18" />
      <path d={d} fill={`url(#g-${id})`} stroke={art.rail} strokeWidth="5" />
      <g clipPath={`url(#c-${id})`}>
        {/* stringer / stripes */}
        {category === "softboard" ? (
          <>
            <rect x="0" y="120" width="120" height="14" fill={art.stripe} />
            <rect x="0" y="142" width="120" height="5" fill={art.stripe} opacity="0.7" />
            {/* soft-top texture lines */}
            {Array.from({ length: 10 }).map((_, i) => (
              <line key={i} x1="0" x2="120" y1={190 + i * 18} y2={190 + i * 18} stroke="white" strokeOpacity="0.12" strokeWidth="2" />
            ))}
          </>
        ) : (
          <>
            <rect x="58.5" y="0" width="3" height="400" fill="#000" opacity="0.18" />
            <path d="M0 250 C40 230 80 270 120 240 L120 262 C80 292 40 252 0 272 Z" fill={art.stripe} />
          </>
        )}
        <path d={d} fill={`url(#s-${id})`} />
      </g>
      {/* traction pad */}
      <rect x="40" y="330" width="40" height="34" rx="10" fill="#111417" opacity="0.2" />
      {/* leash plug */}
      <circle cx="60" cy="378" r="3" fill="#111417" opacity="0.45" />
    </svg>
  );
}
