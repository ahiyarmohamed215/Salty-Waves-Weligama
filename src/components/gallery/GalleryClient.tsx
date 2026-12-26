"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
  const dialogRef = useRef<HTMLDialogElement>(null);
  const touchStartXRef = useRef<number | null>(null);

  useEffect(() => {
    galleryMountedOnce = true;
    lastGalleryCat = cat;
  }, [cat]);

  const visible = useMemo(
    () => (cat === "All" ? galleryItems : galleryItems.filter((g) => g.category === cat)),
    [cat],
  );

  const openPhoto = (idx: number) => {
    setActiveIndex(idx);
    dialogRef.current?.showModal();
  };

  const closeDialog = useCallback(() => {
    dialogRef.current?.close();
  }, []);

  const prev = useCallback(() => {
    setActiveIndex((cur) => (cur === null || visible.length === 0 ? null : (cur - 1 + visible.length) % visible.length));
  }, [visible.length]);

  const next = useCallback(() => {
    setActiveIndex((cur) => (cur === null || visible.length === 0 ? null : (cur + 1) % visible.length));
  }, [visible.length]);

  // Progressive light-dismiss click-outside fallback where closedby="any" is unsupported (Safari)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    const onDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) dialog.close();
    };
    dialog.addEventListener("pointerdown", onDown);
    dialog.addEventListener("pointerup", onUp);
    return () => {
      dialog.removeEventListener("pointerdown", onDown);
      dialog.removeEventListener("pointerup", onUp);
    };
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onClose = () => {
      dialog.returnValue = "";
      setActiveIndex(null);
    };
    dialog.addEventListener("close", onClose);
    return () => dialog.removeEventListener("close", onClose);
  }, []);

  // Arrow-key navigation while modal is open (Esc is handled natively by <dialog>)
  useEffect(() => {
    if (activeIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") prev();
      else if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIndex, prev, next]);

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
                onClick={() => openPhoto(idx)}
                className={cn("relative block w-full overflow-hidden text-left", aspect)}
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

      {/* Native modal <dialog> lightbox with touch swipe support */}
      <dialog
        ref={dialogRef}
        data-lenis-prevent
        aria-labelledby={current ? "lightbox-caption" : undefined}
        aria-label={current ? undefined : "Photo lightbox"}
        {...({ closedby: "any" } as Record<string, string>)}
        className="lightbox-dialog m-auto w-[min(64rem,94vw)] max-w-none overflow-hidden rounded-3xl bg-ocean-950 p-0 text-white shadow-lift"
      >
        {current && (
          <div className="relative flex flex-col">
            <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-3.5">
              <p className="text-xs font-bold uppercase tracking-wider text-teal-200">
                {current.category} · {(activeIndex ?? 0) + 1} / {visible.length}
              </p>
              <button
                type="button"
                onClick={closeDialog}
                autoFocus
                aria-label="Close lightbox"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 focus:outline-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/40"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div
              className="relative flex max-h-[76dvh] touch-pan-y items-center justify-center bg-black/50"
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
                className="max-h-[76dvh] w-auto object-contain"
              />
              {visible.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={prev}
                    aria-label="Previous photo"
                    className="btn-wave btn-wave-primary absolute left-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-ocean/80 text-white"
                  >
                    <ChevronLeft className="h-6 w-6" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={next}
                    aria-label="Next photo"
                    className="btn-wave btn-wave-primary absolute right-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-ocean/80 text-white"
                  >
                    <ChevronRight className="h-6 w-6" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>

            <h1 id="lightbox-caption" className="px-6 py-4 font-sans text-sm font-medium text-white/90">
              {current.caption}
            </h1>
          </div>
        )}
      </dialog>
    </div>
  );
}
