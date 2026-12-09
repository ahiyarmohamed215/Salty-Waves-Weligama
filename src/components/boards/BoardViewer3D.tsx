"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { Move3d } from "lucide-react";
import { BoardArt } from "@/components/boards/BoardArt";
import type { Board } from "@/types/board";

const BoardViewer = dynamic(() => import("@/components/three/BoardViewer"), { ssr: false });

/** 3D board viewer with SVG fallback (no WebGL / before load). */
export function BoardViewer3D({ board }: { board: Board }) {
  const [webgl, setWebgl] = useState(false);
  useEffect(() => {
    try {
      const c = document.createElement("canvas");
      setWebgl(!!(c.getContext("webgl2") || c.getContext("webgl")));
    } catch {
      setWebgl(false);
    }
  }, []);

  return (
    <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[2rem] bg-[radial-gradient(circle_at_50%_35%,#ffffff_0%,#f4f0e8_58%,#e5ddd0_100%)] shadow-lift">
      {webgl ? (
        <div className="absolute inset-0 cursor-grab active:cursor-grabbing">
          <BoardViewer category={board.category} art={board.art} />
        </div>
      ) : (
        <BoardArt category={board.category} art={board.art} title={`${board.name} illustration`} className="absolute inset-x-0 top-8 mx-auto h-[85%]" />
      )}
      {webgl && (
        <p className="pointer-events-none absolute bottom-4 left-1/2 inline-flex -translate-x-1/2 items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-xs font-bold text-ocean backdrop-blur">
          <Move3d className="h-4 w-4" aria-hidden="true" /> Drag to spin in 3D
        </p>
      )}
      <span className="visually-hidden">
        Interactive 3D illustration of the {board.name}. Real photographs will be added by the owner.
      </span>
    </div>
  );
}
