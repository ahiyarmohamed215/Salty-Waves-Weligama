"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { m } from "motion/react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { galleryItems, type GalleryItem } from "@/data/gallery";
import { cn } from "@/lib/utils";
import { isReturningByPop } from "@/lib/navigationState";

type Cat = "All" | GalleryItem["category"];
const CATS: Cat[] = ["All", "Our spot", "Boards & rack", "Surf lessons", "Happy surfers"];

let lastGalleryCat: Cat = "All";
let galleryMountedOnce = false;

/**
 * Computes responsive grid spans for a balanced editorial mosaic with zero orphan gaps
 * on both 2-column mobile/tablet grids and 3-column desktop grids.
 */
function tileSpanClass(idx: number, total: number): { span: string; aspect: string; isFeature: boolean } {
  if (total === 1) {
    return {
      span: "col-span-2 lg:col-span-3",
      aspect: "aspect-[16/10] max-h-[32rem]",
      isFeature: true,
    };
  }
  if (total === 2 || total === 4) {
    return {
      span: "col-span-1",
      aspect: "aspect-[4/5] sm:aspect-[4/3]",
      isFeature: false,
    };
  }
  if (total === 3) {
    const isHero = idx === 0;
    return {
      span: isHero ? "col-span-2 lg:col-span-2" : "col-span-1",
      aspect: isHero ? "aspect-[16/10] lg:aspect-auto lg:h-full" : "aspect-[4/5] lg:aspect-[4/5]",
      isFeature: isHero,
    };
  }

  // For 5+ photos (e.g. All = 14, Our spot = 5):
  // Every 5th tile is a wide hero feature; if the last tile would orphan on a 2-col or 3-col row, widen it too.
  const isHero = idx % 5 === 0;
  const isTrailingWide = idx === total - 1 && total % 5 === 4;
  if (isHero || isTrailingWide) {
    return {
      span: "col-span-2 lg:col-span-2",
      aspect: "aspect-[16/10] sm:aspect-[16/9] lg:aspect-auto lg:h-[22rem]",
      isFeature: true,
    };
  }
  return {
    span: "col-span-1",
    aspect: "aspect-[4/5] sm:aspect-[4/4] lg:aspect-auto lg:h-[22rem]",
    isFeature: false,
  };
}

export function GalleryClient() {
  const [cat, setCat] = useState<Cat>(() =>
    typeof window !== "undefined" && isReturningByPop("/gallery/") ? lastGalleryCat : "All",
  );
  const [eagerAll] = useState(() => typeof window !== "undefined" && galleryMountedOnce);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  useEffect(() => {
    galleryMountedOnce = true;
    lastGalleryCat = cat;
  }, [cat]);

  const visible = useMemo(
    () => (cat === "All" ? galleryItems : galleryItems.filter((g) => g.category === cat)),
    [cat],
  );

  const openPhoto = (idx: number, triggerEl?: HTMLElement | null) => {
    openerRef.current = triggerEl ?? (document.activeElement as HTMLElement | null);
    setActiveIndex(idx);
  };

  const closeLightbox = useCallback(() => {
    setActiveIndex(null);
    const opener = openerRef.current;
    openerRef.current = null;
    if (opener) {
      requestAnimationFrame(() => opener.focus({ preventScroll: true }));
    }
  }, []);

  const prev = useCallback(() => {
    setActiveIndex((cur) => (cur === null || visible.length === 0 ? null : (cur - 1 + visible.length) % visible.length));
  }, [visible.length]);

  const next = useCallback(() => {
    setActiveIndex((cur) => (cur === null || visible.length === 0 ? null : (cur + 1) % visible.length));
  }, [visible.length]);

  // Lock background page scroll cleanly without jumping scroll position, and bind Escape / Arrow keys
  useEffect(() => {
    if (activeIndex === null) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const raf = requestAnimationFrame(() => {
      closeBtnRef.current?.focus({ preventScroll: true });
    });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeLightbox();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        prev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        next();
      }
    };
    window.addEventListener("keydown", onKey);

    return () => {
      cancelAnimationFrame(raf);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [activeIndex, closeLightbox, prev, next]);

  const current = activeIndex !== null ? visible[activeIndex] : null;
  const gridColsClass =
    visible.length === 2 || visible.length === 4 ? "grid-cols-2 lg:grid-cols-2" : "grid-cols-2 lg:grid-cols-3";

  return (
    <div>
      {/* Category filter + live photo count */}
      <div className="reveal flex flex-wrap items-center justify-between gap-4">
        <div
          className="no-scrollbar flex max-w-full gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0"
          role="group"
          aria-label="Filter gallery by category"
        >
          {CATS.map((c) => {
            const count = c === "All" ? galleryItems.length : galleryItems.filter((g) => g.category === c).length;
            return (
              <button
                key={c}
                type="button"
                onClick={() => {
                  setCat(c);
                  setActiveIndex(null);
                }}
                aria-pressed={cat === c}
                className={cn(
                  "relative min-h-[2.5rem] shrink-0 cursor-pointer rounded-full px-4 text-sm font-semibold transition-colors",
                  cat === c
                    ? "text-white"
                    : "btn-wave btn-wave-light bg-white text-ocean ring-1 ring-ocean/12",
                )}
              >
                {cat === c && (
                  <m.span
                    layoutId="gallery-cat-pill"
                    aria-hidden="true"
                    transition={{ type: "spring", stiffness: 390, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-ocean shadow-sm"
                  />
                )}
                <span className="relative z-10">
                  {c} <span className="ml-1 text-xs opacity-65">({count})</span>
                </span>
              </button>
            );
          })}
        </div>
        <p className="text-xs font-semibold text-ink/60" aria-live="polite">
          Showing {visible.length} {visible.length === 1 ? "photo" : "photos"} · Tap any photo to expand
        </p>
      </div>

      {/* Editorial photo mosaic: 2-col mosaic with wide hero frames on mobile, 3-col bento on desktop */}
      <div key={cat} className={cn("mt-7 grid gap-2.5 sm:mt-8 sm:gap-4 lg:gap-5", gridColsClass)}>
        {visible.map((item, idx) => {
          const { span, aspect, isFeature } = tileSpanClass(idx, visible.length);
          return (
            <figure
              key={item.id}
              className={cn(
                "reveal reveal-scale group relative overflow-hidden rounded-[1.35rem] bg-ocean shadow-soft ring-1 ring-ocean/10 transition-shadow hover:shadow-lift sm:rounded-[1.75rem]",
                span,
              )}
            >
              <button
                type="button"
                onClick={(e) => openPhoto(idx, e.currentTarget)}
                className={cn("relative block w-full cursor-pointer overflow-hidden text-left", aspect)}
                aria-label={`Open full view: ${item.caption}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.src}
                  alt={item.alt}
                  width={item.width}
                  height={item.height}
                  loading={eagerAll || idx < 8 ? "eager" : "lazy"}
                  className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ocean-950/85 via-ocean-950/15 to-ocean-950/15 transition-opacity duration-300 group-hover:from-ocean-950/92"
                />

                {/* Top category tag + expand icon */}
                <span className="absolute left-2.5 top-2.5 rounded-full bg-ocean-950/75 px-2.5 py-0.5 text-[0.62rem] font-bold uppercase tracking-wider text-white sm:left-3.5 sm:top-3.5 sm:px-3 sm:py-1 sm:text-[0.68rem]">
                  {item.category}
                </span>
                <span
                  aria-hidden="true"
                  className="absolute right-2.5 top-2.5 inline-flex h-8 w-8 items-center justify-center rounded-full bg-ocean-950/70 text-white opacity-90 transition-opacity sm:right-3.5 sm:top-3.5 sm:h-9 sm:w-9 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-visible:opacity-100"
                >
                  <Expand className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </span>
              </button>

              {/* Overlaid editorial caption (direct child of <figure> for valid HTML) */}
              <figcaption
                className={cn(
                  "pointer-events-none absolute inset-x-0 bottom-0 p-3 text-white sm:p-5",
                  isFeature ? "sm:max-w-xl" : "",
                )}
              >
                <span
                  className={cn(
                    "block leading-snug text-white/95 drop-shadow-[0_1px_6px_rgb(0_0_0/0.6)]",
                    isFeature
                      ? "line-clamp-2 font-display text-sm font-bold sm:text-lg"
                      : "line-clamp-2 text-[0.72rem] font-medium sm:text-sm",
                  )}
                >
                  {item.caption}
                </span>
              </figcaption>
            </figure>
          );
        })}
      </div>

      {/* Portal full-screen lightbox rendered directly on document.body — zero scroll jump or section overlap */}
      {current &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="lightbox-caption"
            onClick={(e) => {
              if (e.target === e.currentTarget) closeLightbox();
            }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-ocean-950/90 p-3 backdrop-blur-md sm:p-6"
          >
            <div className="relative flex max-h-[92dvh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl bg-ocean-950 text-white shadow-lift ring-1 ring-white/15">
              <div className="flex items-center justify-between gap-4 border-b border-white/10 px-4 py-3 sm:px-5 sm:py-3.5">
                <p className="text-xs font-bold uppercase tracking-wider text-teal-200">
                  {current.category} · {(activeIndex ?? 0) + 1} / {visible.length}
                </p>
                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={closeLightbox}
                  aria-label="Close lightbox"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/12 text-white transition-colors hover:bg-white/25"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <div
                className="relative flex min-h-0 flex-1 touch-pan-y items-center justify-center bg-black/55"
                onTouchStart={(e) => {
                  touchStartXRef.current = e.touches[0]?.clientX ?? null;
                }}
                onTouchEnd={(e) => {
                  const startX = touchStartXRef.current;
                  touchStartXRef.current = null;
                  if (startX === null || visible.length <= 1) return;
                  const endX = e.changedTouches[0]?.clientX ?? startX;
                  const delta = endX - startX;
                  if (delta > 45) prev();
                  else if (delta < -45) next();
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={current.src}
                  alt={current.alt}
                  className="max-h-[72dvh] w-auto max-w-full object-contain"
                />
                {visible.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={prev}
                      aria-label="Previous photo"
                      className="absolute left-2.5 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-ocean/85 text-white ring-1 ring-white/20 transition-colors hover:bg-sunset sm:left-3 sm:h-11 sm:w-11"
                    >
                      <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={next}
                      aria-label="Next photo"
                      className="absolute right-2.5 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-ocean/85 text-white ring-1 ring-white/20 transition-colors hover:bg-sunset sm:right-3 sm:h-11 sm:w-11"
                    >
                      <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
                    </button>
                  </>
                )}
              </div>

              <p id="lightbox-caption" className="px-5 py-3.5 text-sm font-medium text-white/90 sm:px-6 sm:py-4">
                {current.caption}
              </p>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
