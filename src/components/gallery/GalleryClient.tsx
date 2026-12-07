"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Camera, ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { galleryItems, type GalleryItem } from "@/data/gallery";
import { PlaceholderBadge } from "@/components/ui/Primitives";
import { cn } from "@/lib/utils";

type Cat = "All" | GalleryItem["category"];
const CATS: Cat[] = ["All", "Bay & waves", "Boards & rack", "Beach sessions"];

export function GalleryClient() {
  const [cat, setCat] = useState<Cat>("All");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const visible = useMemo(
    () => (cat === "All" ? galleryItems : galleryItems.filter((g) => g.category === cat)),
    [cat],
  );
  const photoItems = useMemo(() => visible.filter((g) => Boolean(g.src)), [visible]);

  const openPhoto = (id: string) => {
    const idx = photoItems.findIndex((p) => p.id === id);
    if (idx === -1) return;
    setActiveIndex(idx);
    dialogRef.current?.showModal();
  };

  const closeDialog = useCallback(() => {
    dialogRef.current?.close();
  }, []);

  const prev = useCallback(() => {
    setActiveIndex((cur) => (cur === null || photoItems.length === 0 ? null : (cur - 1 + photoItems.length) % photoItems.length));
  }, [photoItems.length]);

  const next = useCallback(() => {
    setActiveIndex((cur) => (cur === null || photoItems.length === 0 ? null : (cur + 1) % photoItems.length));
  }, [photoItems.length]);

  // Progressive enhancement: light-dismiss click-outside fallback where closedby="any" is unsupported (Safari)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if ("closedBy" in HTMLDialogElement.prototype) return;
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

  // Reset activeIndex when dialog closes (via Esc, Close button or backdrop)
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

  const current = activeIndex !== null ? photoItems[activeIndex] : null;

  return (
    <div>
      {/* Category filter + badge */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="no-scrollbar flex max-w-full gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0" role="group" aria-label="Filter gallery by category">
          {CATS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCat(c)}
              aria-pressed={cat === c}
              className={cn(
                "btn-wave min-h-[2.5rem] shrink-0 rounded-full px-4 text-sm font-semibold",
                cat === c
                  ? "btn-wave-secondary bg-ocean text-white shadow-sm"
                  : "btn-wave-light bg-white text-ocean ring-1 ring-ocean/12",
              )}
            >
              {c}
            </button>
          ))}
        </div>
        <PlaceholderBadge label="Illustrative previews — real photos coming soon" />
      </div>

      {/* Responsive masonry-feel grid */}
      <div className="mt-8 columns-1 gap-6 space-y-6 sm:columns-2 lg:columns-3">
        {visible.map((item) => (
          <figure
            key={item.id}
            className="break-inside-avoid overflow-hidden rounded-[2rem] bg-white shadow-soft ring-1 ring-ocean/8"
          >
            {item.src ? (
              <button
                type="button"
                onClick={() => openPhoto(item.id)}
                className="group relative block w-full overflow-hidden text-left"
                aria-label={`Open full view: ${item.caption}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.src}
                  alt={item.alt}
                  width={item.width}
                  height={item.height}
                  loading="lazy"
                  decoding="async"
                  className="w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span
                  aria-hidden="true"
                  className="absolute right-3 top-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-ocean/75 text-white opacity-0 backdrop-blur transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                >
                  <Expand className="h-4 w-4" />
                </span>
              </button>
            ) : (
              <div
                className="flex flex-col items-center justify-center bg-[radial-gradient(circle_at_30%_20%,#fbf8f0,#f5efdf_60%,#ebe1c6)] px-6 py-16 text-center"
                role="img"
                aria-label={item.alt}
              >
                <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-ocean/8 text-teal">
                  <Camera className="h-7 w-7" aria-hidden="true" />
                </span>
                <p className="mt-4 font-display text-lg font-bold text-ocean">Photo coming soon</p>
                <p className="mt-1 text-xs text-ink/55">Awaiting genuine owner photograph</p>
              </div>
            )}
            <figcaption className="flex items-center justify-between gap-3 px-5 py-4 text-sm text-ink/75">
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
        aria-labelledby={current ? "lightbox-caption" : undefined}
        aria-label={current ? undefined : "Photo lightbox"}
        {...({ closedby: "any" } as Record<string, string>)}
        className="m-auto w-[min(64rem,94vw)] max-w-none overflow-hidden rounded-3xl bg-ocean-950 p-0 text-white shadow-lift"
      >
        {current && current.src && (
          <div className="relative flex flex-col">
            <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-3.5">
              <p className="text-xs font-bold uppercase tracking-wider text-teal-200">
                {current.category} · {(activeIndex ?? 0) + 1} / {photoItems.length}
              </p>
              <button
                type="button"
                onClick={closeDialog}
                autoFocus
                aria-label="Close lightbox"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="relative flex max-h-[75dvh] items-center justify-center bg-black/40">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={current.src}
                alt={current.alt}
                className="max-h-[75dvh] w-auto object-contain"
              />
              {photoItems.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={prev}
                    aria-label="Previous photo"
                    className="absolute left-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-ocean/80 text-white backdrop-blur hover:bg-sunset"
                  >
                    <ChevronLeft className="h-6 w-6" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={next}
                    aria-label="Next photo"
                    className="absolute right-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-ocean/80 text-white backdrop-blur hover:bg-sunset"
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
