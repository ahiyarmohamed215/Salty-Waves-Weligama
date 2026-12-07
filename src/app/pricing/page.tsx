import Link from "next/link";
import { ArrowRight, Calculator, Check, Info, ShieldCheck, Waves } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { Container, PlaceholderBadge, SectionHeading } from "@/components/ui/Primitives";
import { ButtonLink } from "@/components/ui/Button";
import { TiltCard } from "@/components/ui/TiltCard";
import { CtaBand } from "@/components/ui/CtaBand";
import { WaveDivider } from "@/components/ui/WaveDivider";
import { boards, categoryLabels, minRate, skillLabels } from "@/data/boards";
import { lessons } from "@/data/lessons";
import { packageHighlights, periodConfig, rentalConditions } from "@/data/pricing";
import { formatLKR } from "@/lib/pricing";
import { pageMetadata } from "@/lib/seo";
import type { RentalPeriod } from "@/types/board";

export const metadata = pageMetadata({
  title: "Surfboard Rental Prices Weligama (LKR)",
  description:
    "Clear hourly, daily and weekly surfboard rental rates in Weligama, Sri Lanka. Compare per-board prices in LKR, included equipment and rental conditions.",
  path: "/pricing/",
});

const periods: RentalPeriod[] = ["hourly", "daily", "weekly"];

export default function PricingPage() {
  return (
    <>
      <PageHero
        eyebrow="Transparent rates"
        title="Rental prices & packages"
        intro="Simple per-board rates in Sri Lankan Rupees (LKR). Rent for a quick sunrise session, a full beach day or your entire stay in Weligama."
        crumbs={[{ name: "Pricing", path: "/pricing/" }]}
        aside={
          <div className="rounded-3xl border border-white/15 bg-white/10 p-6 backdrop-blur-md">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-teal-200">
              <Calculator className="h-4 w-4 text-sunset" aria-hidden="true" /> Example estimate
            </p>
            <p className="mt-3 font-display text-2xl font-bold text-white">
              2 boards × 2 hours × {formatLKR(1000)} ={" "}
              <span className="text-sunset">{formatLKR(4000)}</span>
            </p>
            <p className="mt-2 text-xs text-white/75">
              Illustrative example only. Pay on collection — availability and final price are confirmed manually.
            </p>
          </div>
        }
      />

      {/* Package tier cards */}
      <section className="py-16 sm:py-24">
        <Container>
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow="Rental periods"
              title="Choose how long you surf"
              intro="Hourly, daily and weekly rates are calculated straightforwardly as duration × rate × quantity."
            />
            <PlaceholderBadge label="Example rates — owner to confirm" />
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {periods.map((p) => {
              const popular = p === "daily";
              const cfg = periodConfig[p];
              return (
                <TiltCard key={p} max={6} className="reveal rounded-[2rem]">
                  <div
                    className={
                      popular
                        ? "relative flex h-full flex-col rounded-[2rem] bg-ocean p-8 text-white shadow-lift"
                        : "relative flex h-full flex-col rounded-[2rem] bg-white p-8 shadow-soft ring-1 ring-ocean/8"
                    }
                  >
                    {popular && (
                      <span className="tilt-pop absolute -top-3 right-8 rounded-full bg-sunset px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-white shadow-soft">
                        Most popular
                      </span>
                    )}
                    <h3 className={popular ? "text-xl font-bold text-teal-200" : "text-xl font-bold text-teal"}>
                      {cfg.label}
                    </h3>
                    <p className="mt-4">
                      <span className="text-sm opacity-65">from </span>
                      <span className="font-display text-5xl font-bold">{formatLKR(minRate(p))}</span>
                      <span className="opacity-65"> / {cfg.unit}</span>
                    </p>
                    <p className={popular ? "mt-2 text-xs text-white/65" : "mt-2 text-xs text-ink/55"}>
                      {cfg.min} to {cfg.max} {cfg.unitPlural} per enquiry · per board
                    </p>
                    <ul className="mt-6 flex-1 space-y-3">
                      {packageHighlights[p].map((h) => (
                        <li key={h} className="flex items-start gap-3">
                          <Check className="mt-0.5 h-5 w-5 shrink-0 text-sunset" aria-hidden="true" />
                          <span className={popular ? "text-white/90" : "text-ink/75"}>{h}</span>
                        </li>
                      ))}
                    </ul>
                    <ButtonLink
                      href={`/booking/?period=${p}`}
                      variant={popular ? "primary" : "secondary"}
                      className="mt-8 w-full"
                    >
                      Calculate &amp; enquire <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </ButtonLink>
                  </div>
                </TiltCard>
              );
            })}
          </div>
        </Container>
      </section>

      <WaveDivider bgClass="bg-sand-50" fillClass="text-sand" midClass="text-sand-200/70" backClass="text-teal/10" />

      {/* Full board rate table (desktop) + clean cards (mobile) */}
      <section className="bg-sand py-14 sm:py-24">
        <Container>
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow="Full rate sheet"
              title="Rates by board"
              intro="All rates come from the same central pricing file used in the booking calculator. No unapproved discounts or hidden extras."
            />
            <PlaceholderBadge label="Placeholder sheet — confirm with owner" />
          </div>

          {/* Mobile card stack (no sideways scrolling required) */}
          <div className="mt-8 space-y-4 md:hidden">
            {boards.map((b) => (
              <article key={b.id} className="rounded-3xl bg-white p-5 shadow-soft ring-1 ring-ocean/8">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-xl font-bold text-ocean">
                      <Link href={`/surfboard-rental-weligama/${b.slug}/`} className="hover:text-teal">
                        {b.name}
                      </Link>
                    </h3>
                    <p className="mt-0.5 text-xs text-ink/60">
                      {categoryLabels[b.category]} · {b.lengthLabel}
                      {b.volumeL ? ` · ${b.volumeL}L` : ""} · {b.skill.map((s) => skillLabels[s]).join(", ")}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-sand px-2.5 py-1 text-[0.7rem] font-semibold text-ocean">
                    {b.inclusions.join(" + ")}
                  </span>
                </div>
                <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                  {periods.map((p) => (
                    <div key={p} className="rounded-2xl bg-sand-50 px-2 py-2.5">
                      <span className="block text-[0.65rem] font-bold uppercase tracking-wider text-ink/55">
                        {periodConfig[p].label}
                      </span>
                      <span className="mt-0.5 block font-display text-sm font-bold text-ocean">
                        {formatLKR(b.rates[p])}
                      </span>
                    </div>
                  ))}
                </div>
                <ButtonLink href={`/booking/?board=${b.slug}`} size="sm" className="mt-4 w-full">
                  Request {b.name} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </ButtonLink>
              </article>
            ))}
          </div>

          {/* Desktop rate table */}
          <div className="mt-10 hidden overflow-hidden rounded-3xl bg-white shadow-soft ring-1 ring-ocean/8 md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                <caption className="visually-hidden">Surfboard rental rates per board in LKR</caption>
                <thead>
                  <tr className="border-b border-ocean/10 bg-ocean text-white">
                    <th scope="col" className="px-6 py-4 font-display text-xs font-bold uppercase tracking-wider">
                      Board
                    </th>
                    <th scope="col" className="px-4 py-4 font-display text-xs font-bold uppercase tracking-wider">
                      Type &amp; Level
                    </th>
                    <th scope="col" className="px-4 py-4 font-display text-xs font-bold uppercase tracking-wider">
                      Included
                    </th>
                    <th scope="col" className="px-4 py-4 text-right font-display text-xs font-bold uppercase tracking-wider">
                      Hourly
                    </th>
                    <th scope="col" className="px-4 py-4 text-right font-display text-xs font-bold uppercase tracking-wider">
                      Daily
                    </th>
                    <th scope="col" className="px-4 py-4 text-right font-display text-xs font-bold uppercase tracking-wider">
                      Weekly
                    </th>
                    <th scope="col" className="px-6 py-4 text-right font-display text-xs font-bold uppercase tracking-wider">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ocean/8">
                  {boards.map((b) => (
                    <tr key={b.id} className="transition-colors hover:bg-sand-50">
                      <th scope="row" className="px-6 py-4 font-bold text-ocean">
                        <Link href={`/surfboard-rental-weligama/${b.slug}/`} className="hover:text-teal hover:underline">
                          {b.name}
                        </Link>
                        <span className="mt-0.5 block text-xs font-normal text-ink/55">
                          {b.lengthLabel}
                          {b.volumeL ? ` · ${b.volumeL}L` : ""}
                        </span>
                      </th>
                      <td className="px-4 py-4 text-ink/75">
                        <span className="font-semibold text-ocean">{categoryLabels[b.category]}</span>
                        <span className="mt-0.5 block text-xs text-ink/55">
                          {b.skill.map((s) => skillLabels[s]).join(", ")}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-ink/75">{b.inclusions.join(", ")}</td>
                      <td className="px-4 py-4 text-right font-display text-base font-bold text-ocean">
                        {formatLKR(b.rates.hourly)}
                      </td>
                      <td className="px-4 py-4 text-right font-display text-base font-bold text-ocean">
                        {formatLKR(b.rates.daily)}
                      </td>
                      <td className="px-4 py-4 text-right font-display text-base font-bold text-ocean">
                        {formatLKR(b.rates.weekly)}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link
                          href={`/booking/?board=${b.slug}`}
                          className="btn-wave btn-wave-primary inline-flex items-center gap-1 rounded-full bg-sunset/15 px-3.5 py-2 text-xs font-bold text-sunset-600 transition-colors hover:bg-sunset hover:text-white"
                        >
                          Request <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <p className="mt-4 flex items-start gap-2 text-xs text-ink/65">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-teal" aria-hidden="true" />
            <span>
              We never silently combine hourly, daily and weekly rates. For custom multi-week trips or group quotes, add
              a note in your enquiry and the owner will reply with a confirmed total.
            </span>
          </p>
        </Container>
      </section>

      <WaveDivider bgClass="bg-sand" fillClass="text-sand-50" midClass="text-teal/10" backClass="text-sand-200/70" />

      {/* Beach surf session rates preview */}
      <section className="py-16 sm:py-24">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[1fr_1.15fr]">
            <div>
              <SectionHeading
                eyebrow="Rental conditions"
                title="Good to know before you rent"
                intro="Everything stays straightforward — collect your board on the beach and pay in person once confirmed."
              />
              <ul className="mt-8 space-y-3.5">
                {rentalConditions.map((cond) => (
                  <li key={cond} className="flex items-start gap-3 rounded-2xl bg-white p-4 shadow-soft ring-1 ring-ocean/5">
                    <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-teal" aria-hidden="true" />
                    <span className="text-sm leading-relaxed text-ink/80">{cond}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-sm text-ink/65">
                Read the full draft{" "}
                <Link href="/rental-terms/" className="font-bold text-teal underline underline-offset-4">
                  rental terms
                </Link>{" "}
                or browse{" "}
                <Link href="/faq/" className="font-bold text-teal underline underline-offset-4">
                  frequently asked questions
                </Link>
                .
              </p>
            </div>

            <div className="rounded-[2rem] bg-ocean p-8 text-white shadow-lift sm:p-10">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-teal-200">
                  <Waves className="h-4 w-4 text-sunset" aria-hidden="true" /> Optional add-on
                </p>
                <PlaceholderBadge
                  label="Owner to confirm"
                  className="border-sunset/70 bg-sunset/20 text-white"
                />
              </div>
              <h2 className="mt-3 text-3xl font-bold sm:text-4xl">Beach surf sessions</h2>
              <p className="mt-3 text-sm leading-relaxed text-white/75">
                Salty Waves is primarily a surfboard rental spot. Beginner beach learning sessions below are illustrative
                and require owner confirmation before publishing.
              </p>
              <ul className="mt-6 divide-y divide-white/12">
                {lessons.map((l) => (
                  <li key={l.id} className="flex items-center justify-between gap-4 py-4">
                    <div>
                      <p className="font-display text-lg font-bold">{l.name}</p>
                      <p className="text-xs text-white/65">
                        {l.durationHours}h · {l.groupSize} · {l.level}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-display text-lg font-bold text-sunset">{formatLKR(l.pricePerPerson)}</p>
                      <p className="text-xs text-white/60">per person</p>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="mt-7 flex flex-wrap gap-3">
                <ButtonLink href="/surf-lessons/" variant="light">
                  Session details <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </ButtonLink>
                <ButtonLink href="/booking/?service=lesson" variant="outline-light">
                  Enquire a session
                </ButtonLink>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <CtaBand
        title="Ready to get an instant estimate?"
        subtitle="Pick your board, quantity and dates in our 4-step enquiry form."
      />
    </>
  );
}
