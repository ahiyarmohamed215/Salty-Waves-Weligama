import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Board, RentalPeriod } from "@/types/board";
import { BoardArt } from "./BoardArt";
import { TiltCard } from "@/components/ui/TiltCard";
import { categoryLabels, skillLabels } from "@/data/boards";
import { formatLKR } from "@/lib/pricing";
import { periodConfig } from "@/data/pricing";

export function BoardCard({ board, period = "hourly", headingLevel = "h3" }: { board: Board; period?: RentalPeriod; headingLevel?: "h2" | "h3" }) {
  const H = headingLevel;
  return (
    <TiltCard max={8} className="h-full rounded-[2rem]">
      <article className="relative flex h-full flex-col overflow-hidden rounded-[2rem] bg-white shadow-soft ring-1 ring-ocean/5 transition-shadow hover:shadow-lift">
        <div className="relative flex h-64 items-end justify-center overflow-hidden bg-[radial-gradient(circle_at_50%_30%,#ffffff,#f4f0e8_62%,#e5ddd0)] pt-6 [transform-style:preserve-3d]">
          <span className="absolute left-4 top-4 rounded-full bg-ocean px-3 py-1 text-xs font-bold text-white">
            {categoryLabels[board.category]}
          </span>
          <span className="absolute right-4 top-4 rounded-full bg-white/80 px-3 py-1 text-xs font-bold text-ocean backdrop-blur">
            {board.lengthLabel}
          </span>
          <BoardArt
            category={board.category}
            art={board.art}
            className="tilt-pop h-56 w-auto -rotate-[18deg] drop-shadow-[0_20px_25px_rgb(9_11_13/0.26)] transition-transform duration-500 group-hover:-rotate-[10deg] group-hover:scale-105"
          />
        </div>
        <div className="flex flex-1 flex-col p-6">
          <H className="text-2xl font-bold text-ocean">
            <Link href={`/surfboard-rental-weligama/${board.slug}/`} className="after:absolute after:inset-0">
              {board.name}
            </Link>
          </H>
          <p className="mt-1 text-sm text-ink/60">{board.tagline}</p>
          <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Skill level">
            {board.skill.map((s) => (
              <li key={s} className="rounded-full bg-teal/10 px-2.5 py-1 text-xs font-semibold text-teal">
                {skillLabels[s]}
              </li>
            ))}
            {board.volumeL && (
              <li className="rounded-full bg-sand px-2.5 py-1 text-xs font-semibold text-ocean/70">{board.volumeL} L</li>
            )}
          </ul>
          <div className="mt-auto flex items-end justify-between pt-6">
            <p>
              <span className="block text-xs font-semibold uppercase tracking-wider text-ink/50">{periodConfig[period].label}</span>
              <span className="font-display text-2xl font-bold text-ocean">{formatLKR(board.rates[period])}</span>
              <span className="text-sm text-ink/50"> / {periodConfig[period].unit}</span>
            </p>
            <span aria-hidden="true" className="btn-wave btn-wave-primary inline-flex h-11 w-11 items-center justify-center rounded-full bg-sunset text-white transition-transform group-hover:rotate-45">
              <ArrowUpRight className="h-5 w-5" />
            </span>
          </div>
        </div>
      </article>
    </TiltCard>
  );
}
