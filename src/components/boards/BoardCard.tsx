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
    <TiltCard max={8} className="reveal card-hover h-full rounded-[2rem]">
      <article className="group relative flex h-full flex-col overflow-hidden rounded-[2rem] bg-white shadow-soft ring-1 ring-ocean/6 transition-[box-shadow,border-color] duration-300 hover:shadow-lift hover:ring-ocean/15">
        <div
          className="relative flex aspect-[4/5] w-full items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_50%_30%,#ffffff,#f4f0e8_62%,#e5ddd0)] bg-cover bg-center lg:[transform-style:preserve-3d]"
          style={board.image ? { backgroundImage: `url(${board.image})` } : undefined}
        >
          <span className="absolute left-4 top-4 z-10 rounded-full bg-ocean/85 px-3 py-1 text-xs font-bold text-white backdrop-blur-sm">
            {categoryLabels[board.category]}
          </span>
          <span className="absolute right-4 top-4 z-10 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-ocean shadow-sm backdrop-blur-sm">
            {board.lengthLabel}
          </span>
          {board.image ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={board.image}
                alt={`${board.name} (${board.lengthLabel}) ${categoryLabels[board.category].toLowerCase()} preview on Weligama Beach`}
                loading="eager"
                decoding="sync"
                className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgb(9_11_13/0.22)_0%,transparent_28%,transparent_76%,rgb(9_11_13/0.2)_100%)]"
              />
            </>
          ) : (
            <BoardArt
              category={board.category}
              art={board.art}
              className="tilt-pop h-[78%] w-auto -rotate-[14deg] drop-shadow-[0_20px_25px_rgb(9_11_13/0.26)] transition-transform duration-500 group-hover:-rotate-[8deg] group-hover:scale-105"
            />
          )}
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
              <span key={period} className="price-pop font-display text-2xl font-bold text-ocean">
                {formatLKR(board.rates[period])}
              </span>
              <span className="text-sm text-ink/50"> / {periodConfig[period].unit}</span>
            </p>
            <span aria-hidden="true" className="btn-wave btn-wave-primary inline-flex h-11 w-11 items-center justify-center rounded-full bg-sunset text-white transition-transform duration-300 group-hover:scale-105 group-hover:rotate-45">
              <ArrowUpRight className="h-5 w-5" />
            </span>
          </div>
        </div>
      </article>
    </TiltCard>
  );
}
