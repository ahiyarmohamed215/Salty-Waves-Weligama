"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { Camera, Move3d } from "lucide-react";
import { BoardArt } from "@/components/boards/BoardArt";
import { categoryLabels } from "@/data/boards";
import { cn } from "@/lib/utils";
import type { Board } from "@/types/board";

const BoardViewer = dynamic(() => import("@/components/three/BoardViewer"), { ssr: false });

/** Leads with the board photograph when available, with an interactive 3D spin toggle. */
export function BoardViewer3D({ board }: { board: Board }) {
  const hasPhoto = Boolean(board.image);
  const [mode, setMode] = useState<"photo" | "3d">(hasPhoto ? "photo" : "3d");
  const [webgl, setWebgl] = useState(false);

  useEffect(() => {
    try {
      const c = document.createElement("canvas");
      setWebgl(!!(c.getContext("webgl2") || c.getContext("webgl")));
    } catch {
      setWebgl(false);
    }
  }, []);

  const show3d = mode === "3d" && webgl;
  const showToggle = hasPhoto && webgl;

  return (
    <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[2rem] bg-[radial-gradient(circle_at_50%_35%,#ffffff_0%,#f4f0e8_58%,#e5ddd0_100%)] shadow-lift">
      {show3d ? (
        <div className="absolute inset-0 cursor-grab active:cursor-grabbing">
          <BoardViewer category={board.category} art={board.art} />
        </div>
      ) : board.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={board.image}
          alt={`${board.name} (${board.lengthLabel}) ${categoryLabels[board.category].toLowerCase()} preview on Weligama Beach`}
          className="h-full w-full object-cover object-center"
        />
      ) : (
        <BoardArt
          category={board.category}
          art={board.art}
          title={`${board.name} illustration`}
          className="absolute inset-x-0 top-8 mx-auto h-[85%]"
        />
      )}

      {show3d && (
        <p
          className={cn(
            "pointer-events-none absolute left-1/2 inline-flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-white/85 px-4 py-1.5 text-xs font-bold text-ocean shadow-sm backdrop-blur",
            showToggle ? "top-4" : "bottom-4",
          )}
        >
          <Move3d className="h-4 w-4" aria-hidden="true" /> Drag to spin in 3D
        </p>
      )}

      {showToggle && (
        <div
          role="group"
          aria-label="Board preview mode"
          className="absolute bottom-3 left-1/2 inline-flex w-max -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-full bg-ocean/85 p-1 shadow-lg ring-1 ring-white/15 backdrop-blur-md"
        >
          <button
            type="button"
            aria-pressed={mode === "photo"}
            onClick={() => setMode("photo")}
            className={cn(
              "inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold transition-colors sm:px-3.5 sm:py-1.5",
              mode === "photo" ? "bg-white text-ocean shadow-sm" : "text-white/85 hover:text-white",
            )}
          >
            <Camera className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> Photo
          </button>
          <button
            type="button"
            aria-pressed={mode === "3d"}
            onClick={() => setMode("3d")}
            className={cn(
              "inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold transition-colors sm:px-3.5 sm:py-1.5",
              mode === "3d" ? "bg-white text-ocean shadow-sm" : "text-white/85 hover:text-white",
            )}
          >
            <Move3d className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> 3D View
          </button>
        </div>
      )}

      <span className="visually-hidden">
        {board.image
          ? `Illustrative preview photograph of the ${board.name}, with an optional interactive 3D shape view.`
          : `Interactive 3D illustration of the ${board.name}. Real photographs will be added by the owner.`}
      </span>
    </div>
  );
}
