"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { m } from "motion/react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { galleryItems, type GalleryItem } from "@/data/gallery";
import { cn } from "@/lib/utils";
import { isReturningByPop } from "@/lib/navigationState";

type Cat = "All" | GalleryItem["category"];
const CATS: Cat[] = ["All", "Our spot", "Boards & rack", "Beach sessions", "Happy surfers"];

let lastGalleryCat: Cat = "All";
let galleryMountedOnce = false;

export function GalleryClient() {
  const [cat, setCat] = useState<Cat>(() =>
    typeof window !== "undefined" && isReturningByPop("/gallery/") ? lastGalleryCat : "All",
  );
  const [eagerAll] = useState(() => typeof window !== "undefined" && galleryMountedOnce);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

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
          Showing {visible.length} {visible.length === 1 ? "photo" : "photos"} · Tap any image to expand
        </p>
      </div>

      {/* Responsive masonry grid */}
      <div key={cat} className="mt-8 columns-1 gap-5 space-y-5 sm:columns-2 sm:gap-6 sm:space-y-6 lg:columns-3">
        {visible.map((item, idx) => (
          <figure
            key={item.id}
            className="reveal reveal-scale card-hover break-inside-avoid overflow-hidden rounded-[1.75rem] bg-white shadow-soft ring-1 ring-ocean/8 hover:shadow-lift sm:rounded-[2rem]"
          >
            <button
              type="button"
              onClick={() => openPhoto(idx)}
              className="group relative block w-full overflow-hidden text-left"
              aria-label={`Open full view: ${item.caption}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.src}
                alt={item.alt}
                width={item.width}
                height={item.height}
                loading={eagerAll || idx < 9 ? "eager" : "lazy"}
                className="h-auto w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
              />
              <span
                aria-hidden="true"
                className="absolute right-3 top-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-ocean/75 text-white opacity-0 backdrop-blur transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
              >
                <Expand className="h-4 w-4" />
              </span>
            </button>
            <figcaption className="flex items-start justify-between gap-3 px-5 py-4 text-sm text-ink/75">
              <span>{item.caption}</span>
              <span className="shrink-0 rounded-full bg-sand px-2.5 py-0.5 text-[0.7rem] font-bold text-ocean">
                {item.category}
              </span>
            </figcaption>
          </figure>
        ))}
      </div>

      {/* Native modal <dialog> lightbox (no role="dialog" / aria-modal per native spec) */}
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

            <div className="relative flex max-h-[76dvh] items-center justify-center bg-black/50">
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
                    className="btn-wave btn-wave-primary absolute left-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-ocean/80 text-white backdrop-blur"
                  >
                    <ChevronLeft className="h-6 w-6" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={next}
                    aria-label="Next photo"
                    className="btn-wave btn-wave-primary absolute right-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-ocean/80 text-white backdrop-blur"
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
