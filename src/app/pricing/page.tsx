import Link from "next/link";
import { ArrowRight, Calculator, Check, Droplets, Info, ShieldCheck, Sparkles, Umbrella, Waves } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { Container, SectionHeading } from "@/components/ui/Primitives";
import { ButtonLink } from "@/components/ui/Button";
import { TiltCard } from "@/components/ui/TiltCard";
import { CtaBand } from "@/components/ui/CtaBand";
import { WaveDivider } from "@/components/ui/WaveDivider";
import { singleLessons, surfPackages } from "@/data/lessons";
import { packageHighlights, periodConfig, RENTAL_RATES, rentalConditions } from "@/data/pricing";
import { formatLKR } from "@/lib/pricing";
import { pageMetadata } from "@/lib/seo";
import type { RentalPeriod } from "@/types/board";

export const metadata = pageMetadata({
  title: "Surfboard Rental, Lesson & Package Prices Weligama (LKR)",
  description:
    "Simple LKR pricing at Salty Waves Weligama: LKR 1,000/hour and LKR 4,000/day board rentals, surf lessons from LKR 6,000, and 3, 5 & 7-day surf packages.",
  path: "/pricing/",
});

const periods: RentalPeriod[] = ["hourly", "daily"];

export default function PricingPage() {
  return (
    <>
      <PageHero
        eyebrow="Transparent rates"
        title="Rental, lesson & package prices"
        intro="Simple, honest rates in Sri Lankan Rupees (LKR). Book hourly or daily surfboard rentals, join a coached surf lesson, or save with a 3, 5 or 7-day surf package."
        crumbs={[{ name: "Pricing", path: "/pricing/" }]}
        aside={
          <div className="rounded-3xl border border-white/15 bg-white/10 p-6 backdrop-blur-md">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-teal-200">
              <Calculator className="h-4 w-4 text-sunset" aria-hidden="true" /> Flat board rental rates
            </p>
            <p className="mt-3 font-display text-2xl font-bold text-white">
              {formatLKR(RENTAL_RATES.hourly)} / hr <span className="text-white/45">·</span>{" "}
              <span className="text-sunset">{formatLKR(RENTAL_RATES.daily)} / day</span>
            </p>
            <p className="mt-2 text-xs text-white/75">
              Same flat rate for every board — no need to pick sizes online. Pay in person on the beach.
            </p>
          </div>
        }
      />

      {/* Board Rental Tier Cards */}
      <section className="py-16 sm:py-24">
        <Container>
          <SectionHeading
            eyebrow="Board rentals"
            title="Hourly or daily surfboard hire"
            intro="Just pick how many boards and how many hours or days you need — our crew matches you with the right board when you walk onto the beach."
          />

          <div className="mt-12 grid gap-6 md:grid-cols-2">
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
                        Full day hire
                      </span>
                    )}
                    <h3 className={popular ? "text-xl font-bold text-teal-200" : "text-xl font-bold text-teal"}>
                      {cfg.label} board rental
                    </h3>
                    <p className="mt-4">
                      <span className="font-display text-5xl font-bold">{formatLKR(cfg.rate)}</span>
                      <span className="opacity-65"> / {cfg.unit}</span>
                    </p>
                    <p className={popular ? "mt-2 text-xs text-white/65" : "mt-2 text-xs text-ink/55"}>
                      {cfg.min} to {cfg.max} {cfg.unitPlural} per booking · per board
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
                      href={`/booking/?service=rental&period=${p}`}
                      variant={popular ? "primary" : "secondary"}
                      className="mt-8 w-full"
                    >
                      Book {cfg.label.toLowerCase()} rental <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </ButtonLink>
                  </div>
                </TiltCard>
              );
            })}
          </div>

          <p className="mt-6 flex items-start gap-2 text-xs text-ink/65">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-teal" aria-hidden="true" />
            <span>
              Example: 2 boards × 2 hours × {formatLKR(RENTAL_RATES.hourly)} = {formatLKR(4000)}. All rates are
              calculated straightforwardly as boards × duration × rate with zero hidden fees.
            </span>
          </p>
        </Container>
      </section>

      <WaveDivider bgClass="bg-sand-50" fillClass="text-sand" midClass="text-sand-200/70" backClass="text-teal/10" />

      {/* Surf Lessons & Multi-Day Packages */}
      <section className="bg-sand py-16 sm:py-24">
        <Container>
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow="Surf lessons & packages"
              title="Coached lessons & multi-day packs"
              intro="Learn with our instructor Dila in Weligama Bay — board, leash and rash vest included with every lesson."
            />
            <ButtonLink href="/surf-lessons/" variant="secondary" size="sm">
              Full lesson details <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
          </div>

          <div className="mt-10 grid gap-8 lg:grid-cols-2">
            {/* Single lessons card */}
            <div className="rounded-[2rem] bg-white p-7 shadow-soft ring-1 ring-ocean/8 sm:p-9">
              <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-teal">
                <Waves className="h-4 w-4 text-sunset" aria-hidden="true" /> Single surf lessons
              </p>
              <h3 className="mt-2 text-2xl font-bold text-ocean sm:text-3xl">Per-person lesson rates</h3>
              <ul className="mt-6 divide-y divide-ocean/10">
                {singleLessons.map((l) => (
                  <li key={l.id} className="flex items-center justify-between gap-4 py-4">
                    <div>
                      <p className="font-display text-lg font-bold text-ocean">{l.name}</p>
                      <p className="text-xs text-ink/60">
                        {l.durationHours} {l.durationHours === 1 ? "hour" : "hours"} · {l.groupSize} · {l.level}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 text-right">
                      <div>
                        <p className="font-display text-lg font-bold text-sunset">{formatLKR(l.pricePerPerson)}</p>
                        <p className="text-xs text-ink/55">per person</p>
                      </div>
                      <Link
                        href={`/booking/?service=lesson&session=${l.slug}`}
                        className="btn-wave btn-wave-primary hidden rounded-full bg-sunset/15 px-3 py-1.5 text-xs font-bold text-sunset-600 transition-colors hover:bg-sunset hover:text-white sm:inline-flex"
                      >
                        Book
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
              <ButtonLink href="/booking/?service=lesson" variant="secondary" className="mt-6 w-full">
                Book a surf lesson <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
            </div>

            {/* Multi-day packages card */}
            <div className="rounded-[2rem] bg-ocean p-7 text-white shadow-lift sm:p-9">
              <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-teal-200">
                <Sparkles className="h-4 w-4 text-sunset" aria-hidden="true" /> Multi-day surf packages
              </p>
              <h3 className="mt-2 text-2xl font-bold sm:text-3xl">3, 5 &amp; 7-Day Packages</h3>
              <p className="mt-2 text-sm text-white/75">
                Every package includes 1 surf lesson/day (board &amp; rash vest), 1 hour free sun bed every day of your
                package, plus a complimentary king coconut &amp; water.
              </p>
              <ul className="mt-5 divide-y divide-white/12">
                {surfPackages.map((pkg) => (
                  <li key={pkg.id} className="flex items-center justify-between gap-4 py-4">
                    <div>
                      <p className="font-display text-lg font-bold">{pkg.name}</p>
                      <p className="text-xs text-white/65">
                        {pkg.days} daily lessons · {pkg.days} × 1h free sun bed
                      </p>
                    </div>
                    <div className="flex items-center gap-3 text-right">
                      <div>
                        <p className="font-display text-xl font-bold text-sunset">{formatLKR(pkg.pricePerPerson)}</p>
                        <p className="text-xs text-white/60">per person</p>
                      </div>
                      <Link
                        href={`/booking/?service=lesson&session=${pkg.slug}`}
                        className="btn-wave btn-wave-outline hidden rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-sunset hover:border-sunset sm:inline-flex"
                      >
                        Book
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="mt-5 flex flex-wrap gap-2 text-xs font-semibold text-teal-100">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1">
                  <Umbrella className="h-3.5 w-3.5 text-sunset" aria-hidden="true" /> Daily 1h free sun bed
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1">
                  <Droplets className="h-3.5 w-3.5 text-sunset" aria-hidden="true" /> Free king coconut &amp; water
                </span>
              </div>
              <ButtonLink href="/booking/?service=lesson&tab=package" variant="primary" className="mt-6 w-full">
                Book a surf package <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
            </div>
          </div>
        </Container>
      </section>

      <WaveDivider bgClass="bg-sand" fillClass="text-sand-50" midClass="text-teal/10" backClass="text-sand-200/70" />

      {/* Rental & Lesson Conditions */}
      <section className="py-16 sm:py-24">
        <Container>
          <SectionHeading
            eyebrow="Rental & lesson conditions"
            title="Good to know before you paddle out"
            intro="Everything stays straightforward — sign our short beach agreement, collect your board and pay in person."
          />
          <ul className="mt-8 grid gap-4 md:grid-cols-2">
            {rentalConditions.map((cond) => (
              <li key={cond} className="flex items-start gap-3 rounded-2xl bg-white p-4 shadow-soft ring-1 ring-ocean/5">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-teal" aria-hidden="true" />
                <span className="text-sm leading-relaxed text-ink/80">{cond}</span>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm text-ink/65">
            Read our{" "}
            <Link href="/rental-terms/" className="font-bold text-teal underline underline-offset-4">
              rental &amp; lesson terms
            </Link>{" "}
            or browse{" "}
            <Link href="/faq/" className="font-bold text-teal underline underline-offset-4">
              frequently asked questions
            </Link>
            .
          </p>
        </Container>
      </section>

      <CtaBand
        title="Ready to get an instant estimate?"
        subtitle="Pick a board rental, surf lesson or 3, 5 or 7-day package in our quick 4-step form."
      />
    </>
  );
}
