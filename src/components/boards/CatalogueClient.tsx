"use client";

import { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { m } from "motion/react";
import Link from "next/link";
import { ArrowRight, Compass, RotateCcw, SlidersHorizontal } from "lucide-react";
import { boards, categoryLabels, skillLabels, stockedCategories } from "@/data/boards";
import { periodConfig } from "@/data/pricing";
import type { BoardCategory, RentalPeriod, SkillLevel } from "@/types/board";
import { BoardCard } from "./BoardCard";
import { PlaceholderBadge } from "@/components/ui/Primitives";
import { buttonClass } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { isReturningByPop } from "@/lib/navigationState";

interface SavedCatalogueState {
  category: BoardCategory | "all";
  skill: SkillLevel | "all";
  size: SizeFilter;
  period: RentalPeriod;
  sort: SortOption;
}

let lastCatalogueState: SavedCatalogueState | null = null;
const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

type SizeFilter = "all" | "short" | "mid" | "long";
type SortOption = "price-asc" | "price-desc" | "length-desc" | "length-asc";

const sizeOptions: { value: SizeFilter; label: string }[] = [
  { value: "all", label: "All sizes" },
  { value: "short", label: "Under 7'0\"" },
  { value: "mid", label: "7'0\" – 8'5\"" },
  { value: "long", label: "8'6\" & up" },
];

const skills: SkillLevel[] = ["beginner", "intermediate", "advanced"];
const periods: RentalPeriod[] = ["hourly", "daily", "weekly"];

function matchesSize(lengthFt: number, size: SizeFilter) {
  if (size === "short") return lengthFt < 7;
  if (size === "mid") return lengthFt >= 7 && lengthFt <= 8.5;
  if (size === "long") return lengthFt > 8.5;
  return true;
}

export function CatalogueClient() {
  const categories = useMemo(() => stockedCategories(), []);

  const readInitial = (): SavedCatalogueState => {
    if (typeof window !== "undefined" && isReturningByPop("/surfboard-rental-weligama/") && lastCatalogueState) {
      return lastCatalogueState;
    }
    return { category: "all", skill: "all", size: "all", period: "hourly", sort: "price-asc" };
  };

  const [category, setCategory] = useState<BoardCategory | "all">(() => readInitial().category);
  const [skill, setSkill] = useState<SkillLevel | "all">(() => readInitial().skill);
  const [size, setSize] = useState<SizeFilter>(() => readInitial().size);
  const [period, setPeriod] = useState<RentalPeriod>(() => readInitial().period);
  const [sort, setSort] = useState<SortOption>(() => readInitial().sort);

  // Sync optional ?type= deep link before paint without useSearchParams() so there is no Loading box or 6→2 flash
  useIsomorphicLayoutEffect(() => {
    const param = new URLSearchParams(window.location.search).get("type");
    if (param && categories.includes(param as BoardCategory)) {
      setCategory(param as BoardCategory);
    } else if (isReturningByPop("/surfboard-rental-weligama/") && lastCatalogueState) {
      setCategory(lastCatalogueState.category);
      setSkill(lastCatalogueState.skill);
      setSize(lastCatalogueState.size);
      setPeriod(lastCatalogueState.period);
      setSort(lastCatalogueState.sort);
    }
  }, [categories]);

  useEffect(() => {
    lastCatalogueState = { category, skill, size, period, sort };
  }, [category, skill, size, period, sort]);

  const filtered = useMemo(() => {
    const list = boards.filter((b) => {
      if (category !== "all" && b.category !== category) return false;
      if (skill !== "all" && !b.skill.includes(skill)) return false;
      if (!matchesSize(b.lengthFt, size)) return false;
      return true;
    });
    return [...list].sort((a, b) => {
      if (sort === "price-asc") return a.rates[period] - b.rates[period];
      if (sort === "price-desc") return b.rates[period] - a.rates[period];
      if (sort === "length-desc") return b.lengthFt - a.lengthFt;
      return a.lengthFt - b.lengthFt;
    });
  }, [category, skill, size, period, sort]);

  const hasFilters = category !== "all" || skill !== "all" || size !== "all";

  function resetFilters() {
    setCategory("all");
    setSkill("all");
    setSize("all");
    setSort("price-asc");
  }

  return (
    <div>
      {/* Filter bar */}
      <div className="reveal rounded-3xl bg-white p-5 shadow-soft ring-1 ring-ocean/8 sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-2 text-sm font-bold text-ocean">
            <SlidersHorizontal className="h-4 w-4 text-teal" aria-hidden="true" />
            <span>Filter boards</span>
            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="ml-2 inline-flex items-center gap-1 rounded-full bg-sand px-3 py-1 text-xs font-semibold text-ocean hover:bg-sand-200"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" /> Reset
              </button>
            )}
          </div>

          {/* Period segmented control */}
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-bold uppercase tracking-wider text-ink/55">Show rate:</span>
            <div role="group" aria-label="Display rental period" className="inline-flex rounded-full bg-sand p-1">
              {periods.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPeriod(p)}
                  aria-pressed={period === p}
                  className={cn(
                    "relative min-h-[2.25rem] cursor-pointer rounded-full px-3.5 text-xs font-bold transition-colors",
                    period === p ? "text-white" : "text-ocean/75 hover:text-ocean",
                  )}
                >
                  {period === p && (
                    <m.span
                      layoutId="catalogue-period-pill"
                      aria-hidden="true"
                      transition={{ type: "spring", stiffness: 400, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-ocean shadow-sm"
                    />
                  )}
                  <span className="relative z-10">{periodConfig[p].label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Category chips — scrollable on narrow phones, wrapping cleanly on sm+ */}
        <div
          className="no-scrollbar mt-5 flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0"
          role="group"
          aria-label="Filter by board type"
        >
          <button
            type="button"
            onClick={() => setCategory("all")}
            aria-pressed={category === "all"}
            className={cn(
              "btn-wave min-h-[2.5rem] shrink-0 rounded-full px-4 text-sm font-semibold",
              category === "all"
                ? "btn-wave-secondary bg-teal text-white shadow-sm"
                : "btn-wave-ghost bg-sand-50 text-ocean ring-1 ring-ocean/12",
            )}
          >
            All types ({boards.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              aria-pressed={category === cat}
              className={cn(
                "btn-wave min-h-[2.5rem] shrink-0 rounded-full px-4 text-sm font-semibold",
                category === cat
                  ? "btn-wave-secondary bg-teal text-white shadow-sm"
                  : "btn-wave-ghost bg-sand-50 text-ocean ring-1 ring-ocean/12",
              )}
            >
              {categoryLabels[cat]}
            </button>
          ))}
        </div>

        {/* Secondary selects */}
        <div className="mt-5 grid gap-4 border-t border-ocean/8 pt-5 sm:grid-cols-3">
          <div>
            <label htmlFor="filter-skill" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink/60">
              Skill level
            </label>
            <select
              id="filter-skill"
              value={skill}
              onChange={(e) => setSkill(e.target.value as SkillLevel | "all")}
              className="field-input py-2.5 text-sm"
            >
              <option value="all">All levels</option>
              {skills.map((s) => (
                <option key={s} value={s}>
                  {skillLabels[s]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-size" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink/60">
              Board length
            </label>
            <select
              id="filter-size"
              value={size}
              onChange={(e) => setSize(e.target.value as SizeFilter)}
              className="field-input py-2.5 text-sm"
            >
              {sizeOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="sort-boards" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink/60">
              Sort by
            </label>
            <select
              id="sort-boards"
              value={sort}
              onChange={(e) => setSort(e.target.value as SortOption)}
              className="field-input py-2.5 text-sm"
            >
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="length-desc">Length: longest first</option>
              <option value="length-asc">Length: shortest first</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results header */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold text-ink/70" aria-live="polite">
          Showing <span className="font-bold text-ocean">{filtered.length}</span>{" "}
          {filtered.length === 1 ? "board" : "boards"} · Availability subject to confirmation
        </p>
        <PlaceholderBadge label="Example inventory & rates — owner to confirm" />
      </div>

      {/* Grid */}
      {filtered.length > 0 ? (
        <div key={`${category}-${skill}-${size}-${sort}`} className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((board) => (
            <BoardCard key={board.id} board={board} period={period} headingLevel="h2" />
          ))}

          {/* Help me choose card */}
          <article className="reveal card-hover flex h-full flex-col justify-between rounded-[2rem] border-2 border-dashed border-teal/35 bg-gradient-to-br from-sand via-sand-50 to-white p-7 hover:border-teal/65 hover:shadow-lift">
            <div>
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-teal/15 text-teal">
                <Compass className="h-6 w-6" aria-hidden="true" />
              </span>
              <h2 className="mt-5 text-2xl font-bold text-ocean">Not sure which board?</h2>
              <p className="mt-2 leading-relaxed text-ink/70">
                Tell us your height, weight and surfing experience — we&apos;ll match you with the best board for
                Weligama&apos;s conditions on the day.
              </p>
            </div>
            <div className="mt-8 space-y-2.5">
              <Link href={`/booking/?board=help-me-choose&period=${period}`} className={buttonClass("primary", "md", "w-full")}>
                Help me choose <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/blog/what-size-surfboard-should-a-beginner-rent/"
                className="block text-center text-xs font-bold text-teal hover:underline"
              >
                Read our board size guide
              </Link>
            </div>
          </article>
        </div>
      ) : (
        <div className="step-enter mt-10 rounded-3xl bg-white p-12 text-center shadow-soft ring-1 ring-ocean/8">
          <h2 className="text-2xl font-bold text-ocean">No boards match those filters</h2>
          <p className="mx-auto mt-2 max-w-md text-ink/70">
            Try clearing a filter, or send a &ldquo;Help me choose&rdquo; enquiry and we&apos;ll check what&apos;s ready on the rack.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={resetFilters} className={buttonClass("secondary", "md")}>
              Reset filters
            </button>
            <Link href="/booking/?board=help-me-choose" className={buttonClass("primary", "md")}>
              Help me choose
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
