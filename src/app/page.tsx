import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  ChevronDown,
  Clock,
  Droplets,
  MapPin,
  MessageCircle,
  Package,
  Send,
  Sparkles,
  Star,
  Sunrise,
  Sunset,
  Umbrella,
  Users,
  Waves,
  HeartHandshake,
  BadgeCheck,
} from "lucide-react";
import type { Metadata } from "next";
import { HomeHero } from "@/components/home/HomeHero";
import { Container, PlaceholderBadge, SectionHeading } from "@/components/ui/Primitives";
import { ButtonLink } from "@/components/ui/Button";
import { TiltCard } from "@/components/ui/TiltCard";
import { WaveDivider } from "@/components/ui/WaveDivider";
import { OceanPulse } from "@/components/ui/OceanPulse";
import { PalmDecor } from "@/components/ui/PalmDecor";
import { CtaBand } from "@/components/ui/CtaBand";
import { singleLessons, surfPackages } from "@/data/lessons";
import { faqs } from "@/data/faqs";
import { reviews } from "@/data/reviews";
import { business } from "@/data/business";
import { packageHighlights, periodConfig, RENTAL_RATES } from "@/data/pricing";
import { formatLKR } from "@/lib/pricing";
import type { RentalPeriod } from "@/types/board";

export const metadata: Metadata = {
  title: { absolute: "Surfboard Rental & Surf Lessons Weligama, Sri Lanka | Salty Waves" },
  description:
    "Surfboard rentals (LKR 1,000/hr or LKR 4,000/day), surf lessons, and multi-day surf packages on Weligama Bay with Salty Waves.",
  alternates: { canonical: "/" },
  openGraph: {
    url: "/",
    title: "Surfboard Rental & Surf Lessons Weligama, Sri Lanka | Salty Waves",
    description: "Flat LKR board rentals, surf lessons and multi-day surf packages on Weligama Bay.",
    images: [{ url: "/images/og/og-default.jpg", width: 1200, height: 630, alt: "Weligama Bay at sunset" }],
  },
};

const services = [
  {
    title: "Surfboard Rentals",
    text: "Hourly or daily board hire with leash included — matched to your level on the sand.",
    href: "/booking/?service=rental",
    cta: "Book a board",
    image: "/images/home/rental-rack.webp",
    alt: "Salty Waves wooden surfboard rack and rash vests under beach trees overlooking Taprobane Island at sunrise",
    imgPos: "object-[50%_74%]",
    icon: Package,
  },
  {
    title: "Surf Lessons",
    text: "Beginner, group, intermediate, and private 1-to-1 coaching with all gear included.",
    href: "/surf-lessons/",
    cta: "View lessons",
    image: "/images/home/lesson-beach.webp",
    alt: "Surf instructor coaching four beginner surfers standing on teal and yellow softboards on Weligama Beach at sunrise",
    imgPos: "object-center",
    icon: Users,
  },
  {
    title: "Surf Packages",
    text: "Daily surf lessons with free sun bed time, fresh king coconut, and water.",
    href: "/surf-lessons/#packages",
    cta: "View packages",
    image: "/images/gallery/beach-sunrise-cabanas.webp",
    alt: "Turquoise beach cabanas and teal rental surfboards on Weligama Bay at pink sunrise",
    imgPos: "object-[50%_68%]",
    icon: Sunrise,
  },
];

const steps = [
  {
    icon: Waves,
    title: "Choose rental or lesson",
    text: "Pick surfboard rental (boards + hours or days), a surf lesson, or a multi-day surf package.",
  },
  {
    icon: CalendarDays,
    title: "Pick date & time",
    text: "Choose your Sri Lanka start time and see your exact LKR total right away.",
  },
  {
    icon: Send,
    title: "Send your enquiry",
    text: "By WhatsApp or email. We confirm availability and schedule manually.",
  },
  {
    icon: Sparkles,
    title: "Sign, collect & surf",
    text: "Sign our quick agreement on the beach, get fitted with the right board and paddle out.",
  },
];

const beachExperiences = [
  {
    title: "Sunrise Surf",
    tag: "From 6:30 AM",
    text: "Glassy morning waves and pink skies across Weligama Bay before the breeze picks up.",
    image: "/images/gallery/beach-rack-sunrise.webp",
    alt: "Salty Waves surfboard rack overlooking Taprobane Island at pink sunrise",
    imgPos: "object-[50%_70%]",
    icon: Sunrise,
  },
  {
    title: "Shaded Sun Beds",
    tag: "Beachfront",
    text: "Stretch out on breezy sun beds right on the sand between surfs — steps from the water.",
    image: "/images/gallery/beach-sunrise-cabanas.webp",
    alt: "Turquoise shaded beach sun beds along Weligama Bay shoreline",
    imgPos: "object-[50%_68%]",
    icon: Umbrella,
  },
  {
    title: "Fresh Cool King Coconut",
    tag: "Chilled thambili",
    text: "Rehydrate under the beach trees with ice-cold, freshly cut Sri Lankan king coconut.",
    image: "/images/gallery/king-coconuts-beach.webp",
    alt: "Fresh orange Sri Lankan king coconuts hanging under coastal trees on Weligama Beach",
    imgPos: "object-center",
    icon: Droplets,
  },
  {
    title: "Golden Sunset Chill",
    tag: "Until 6:30 PM",
    text: "Catch warm golden-hour waves and unwind with Taprobane Island glowing at dusk.",
    image: "/images/gallery/post-surf-sunset-chill.webp",
    alt: "Smiling surfers relaxing with cold drinks overlooking Taprobane Island at sunset",
    imgPos: "object-center",
    icon: Sunset,
  },
];

const why = [
  { icon: BadgeCheck, title: "Well-kept boards", text: "Boards are rinsed, checked and matched to your level on the beach." },
  { icon: HeartHandshake, title: "Clear, fair prices", text: "Flat LKR 1,000/hr & LKR 4,000/day board rates and transparent lesson pricing." },
  { icon: Umbrella, title: "Sun beds & king coconuts", text: "Chill in the shade with ice-cold king coconuts from sunrise to sunset." },
  { icon: MessageCircle, title: "Friendly local crew", text: "Warm, welcoming local team right on Beach Road — message us anytime." },
];

const periods: RentalPeriod[] = ["hourly", "daily"];

export default function HomePage() {
  const homeFaqs = faqs.slice(0, 5);

  return (
    <>
      <HomeHero />

      {/* Editorial monochrome obsidian wave marquee */}
      <div className="relative -mt-px overflow-hidden border-b border-white/10 bg-ocean-950 py-3.5 text-sand sm:py-4" aria-hidden="true">
        <div className="marquee flex w-max gap-8 whitespace-nowrap font-display text-sm font-bold uppercase tracking-[0.18em] sm:gap-10 sm:text-base">
          {Array.from({ length: 2 }).map((_, k) => (
            <div key={k} className="flex gap-8 sm:gap-10">
              {[
                "Sunrise & sunset surf",
                "Shaded sun beds",
                "Fresh cool king coconuts",
                "Board rentals · LKR 1,000/hr",
                "Full day · LKR 4,000",
                "Surf lessons & packages",
                "Taprobane Island views",
                "Weligama Bay",
                "Pay on the beach",
              ].map((t) => (
                <span key={t} className="flex items-center gap-8 sm:gap-10">
                  {t} <Waves className="h-4 w-4 text-sunset sm:h-4.5 sm:w-4.5" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Live Sri Lanka coastal pulse strip */}
      <div className="bg-sand-50 pt-8 sm:pt-10">
        <Container className="flex justify-center">
          <OceanPulse />
        </Container>
      </div>

      {/* Services */}
      <section id="services" className="scroll-mt-24 py-16 sm:py-24 lg:py-28">
        <Container>
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <SectionHeading
              eyebrow="What we do"
              title={
                <>
                  Everything you need to <span className="text-teal">surf Weligama</span>
                </>
              }
              intro="Boards, lessons, and multi-day packages — right on Weligama Beach."
            />
            <ButtonLink href="/booking/" variant="secondary" className="w-full sm:w-auto lg:self-auto">
              Book now <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
          </div>
          <div className="mt-10 grid gap-6 sm:mt-14 md:grid-cols-3">
            {services.map((s, i) => (
              <TiltCard key={s.title} className="reveal rounded-[2rem]" max={7}>
                <article className="relative flex h-full flex-col overflow-hidden rounded-[2rem] bg-white shadow-soft ring-1 ring-ocean/5 transition-shadow hover:shadow-lift">
                  <div className="relative h-52 overflow-hidden sm:h-60">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={s.image}
                      alt={s.alt}
                      loading="eager"
                      width={800}
                      height={600}
                      className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-110 ${s.imgPos}`}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-ocean/65 to-transparent" />
                    <span className="tilt-pop absolute bottom-4 left-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-sunset shadow-soft">
                      <s.icon className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <span className="absolute right-4 top-4 font-display text-5xl font-bold text-white/40">
                      0{i + 1}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-6 sm:p-7">
                    <h3 className="text-2xl font-bold text-ocean">{s.title}</h3>
                    <p className="mt-2.5 flex-1 text-sm leading-relaxed text-ink/70 sm:mt-3 sm:text-base">{s.text}</p>
                    <Link
                      href={s.href}
                      className="mt-5 inline-flex items-center gap-2 font-bold text-sunset after:absolute after:inset-0 sm:mt-6"
                    >
                      {s.cta}{" "}
                      <ArrowUpRight
                        className="h-4 w-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
                        aria-hidden="true"
                      />
                    </Link>
                  </div>
                </article>
              </TiltCard>
            ))}
          </div>
        </Container>
      </section>

      <WaveDivider bgClass="bg-sand-50" fillClass="text-ocean" midClass="text-teal/35" backClass="text-teal-400/20" />

      {/* Rentals & Packages on Dark Ocean */}
      <section className="grain relative overflow-hidden bg-ocean py-16 text-white sm:py-24 lg:py-28">
        <div aria-hidden="true" className="ocean-caustics pointer-events-none absolute -inset-12 opacity-60" />
        <PalmDecor side="left" className="pointer-events-none absolute -left-14 top-10 hidden h-72 w-64 text-white/[0.05] md:block" />
        <PalmDecor side="right" className="pointer-events-none absolute -right-10 bottom-10 h-60 w-52 text-white/[0.06] sm:h-72 sm:w-64" />

        <Container className="relative">
          <SectionHeading
            light
            center
            eyebrow="Rates & packages"
            title="Simple, transparent LKR pricing"
            intro="Flat hourly and daily board rental rates with zero guesswork, plus multi-day surf packages."
          />
          <div className="mt-10 grid gap-6 sm:mt-14 lg:grid-cols-3">
            {periods.map((p) => {
              const popular = p === "daily";
              const cfg = periodConfig[p];
              return (
                <TiltCard key={p} max={6} className="reveal rounded-[2rem]">
                  <div
                    className={
                      popular
                        ? "relative flex h-full flex-col rounded-[2rem] border-2 border-sunset bg-white p-7 text-ocean shadow-lift sm:p-8"
                        : "relative flex h-full flex-col rounded-[2rem] border border-white/15 bg-white/[0.08] p-7 text-white backdrop-blur-md sm:p-8"
                    }
                  >
                    {popular && (
                      <span className="tilt-pop absolute -top-3 right-6 rounded-full bg-sunset px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-white shadow-soft sm:right-8">
                        Full day hire
                      </span>
                    )}
                    <h3 className={popular ? "text-xl font-bold text-teal" : "text-xl font-bold text-teal-200"}>
                      {cfg.label} board rental
                    </h3>
                    <p className="mt-4">
                      <span className="font-display text-4xl font-bold sm:text-5xl">{formatLKR(cfg.rate)}</span>
                      <span className="opacity-65"> / {cfg.unit}</span>
                    </p>
                    <ul className="mt-6 flex-1 space-y-3 text-sm sm:text-base">
                      {packageHighlights[p].map((h) => (
                        <li key={h} className="flex items-start gap-3">
                          <Check className="mt-0.5 h-5 w-5 shrink-0 text-sunset" aria-hidden="true" />
                          <span className={popular ? "text-ink/80" : "text-white/90"}>{h}</span>
                        </li>
                      ))}
                    </ul>
                    <ButtonLink
                      href={`/booking/?service=rental&period=${p}`}
                      variant={popular ? "primary" : "light"}
                      className="mt-8 w-full"
                    >
                      Book {cfg.label.toLowerCase()} rental
                    </ButtonLink>
                  </div>
                </TiltCard>
              );
            })}

            {/* Multi-day Surf Packages card */}
            <TiltCard max={6} className="reveal rounded-[2rem]">
              <div className="relative flex h-full flex-col rounded-[2rem] border border-white/15 bg-white/[0.08] p-7 text-white backdrop-blur-md sm:p-8">
                <span className="tilt-pop absolute -top-3 right-6 rounded-full bg-teal px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-white shadow-soft sm:right-8">
                  Best value
                </span>
                <h3 className="text-xl font-bold text-teal-200">Multi-Day Surf Packages</h3>
                <p className="mt-4">
                  <span className="text-sm opacity-65">from </span>
                  <span className="font-display text-4xl font-bold text-sunset sm:text-5xl">
                    {formatLKR(surfPackages[0].pricePerPerson)}
                  </span>
                  <span className="opacity-65"> / 3 days</span>
                </p>
                <ul className="mt-6 flex-1 space-y-3 text-sm sm:text-base">
                  {[
                    "3 days LKR 19,000 · 5 days LKR 30,000 · 7 days LKR 43,000",
                    "1 coached surf lesson per day (board & rash vest)",
                    "1 hour free sun bed every day + free king coconut & water",
                  ].map((h) => (
                    <li key={h} className="flex items-start gap-3">
                      <Check className="mt-0.5 h-5 w-5 shrink-0 text-sunset" aria-hidden="true" />
                      <span className="text-white/90">{h}</span>
                    </li>
                  ))}
                </ul>
                <ButtonLink href="/booking/?service=lesson&tab=package" variant="light" className="mt-8 w-full">
                  Book a surf package
                </ButtonLink>
              </div>
            </TiltCard>
          </div>
          <p className="mt-8 text-center text-sm text-white/70">
            Example: 2 boards × 2 hours × {formatLKR(RENTAL_RATES.hourly)} = {formatLKR(4000)}.{" "}
            <Link href="/pricing/" className="font-semibold text-teal-200 underline underline-offset-4 hover:text-white">
              See full price list
            </Link>
          </p>
        </Container>
      </section>

      <WaveDivider bgClass="bg-ocean" fillClass="text-sand" midClass="text-teal-400/30" backClass="text-teal/40" />

      {/* How it works */}
      <section className="relative overflow-hidden bg-sand py-16 sm:py-24 lg:py-28">
        <Container>
          <SectionHeading center eyebrow="How it works" title="From enquiry to first wave in 4 steps" />
          <ol className="relative mt-12 grid gap-5 sm:mt-16 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
            <div
              aria-hidden="true"
              className="absolute left-0 right-0 top-12 hidden h-0.5 bg-[repeating-linear-gradient(90deg,#33535A_0_10px,transparent_10px_20px)] opacity-35 lg:block"
            />
            {steps.map((s, i) => (
              <li key={s.title} className="reveal relative">
                <TiltCard max={10} className="h-full rounded-[1.75rem]">
                  <div className="h-full rounded-[1.75rem] bg-white p-6 shadow-soft sm:p-7">
                    <div className="tilt-pop relative inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-ocean text-white shadow-lift sm:h-16 sm:w-16">
                      <s.icon className="h-6 w-6 sm:h-7 sm:w-7" aria-hidden="true" />
                      <span className="absolute -right-2 -top-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-sunset text-xs font-bold">
                        {i + 1}
                      </span>
                    </div>
                    <h3 className="mt-5 text-xl font-bold text-ocean sm:mt-6">{s.title}</h3>
                    <p className="mt-2 text-sm text-ink/70 sm:text-base">{s.text}</p>
                  </div>
                </TiltCard>
              </li>
            ))}
          </ol>
          <p className="mx-auto mt-8 max-w-2xl text-center text-sm text-ink/60 sm:mt-10">
            An enquiry is not an instant confirmed reservation — we check availability and confirm manually. No online payment required.
          </p>
        </Container>
      </section>

      <WaveDivider bgClass="bg-sand" fillClass="text-sand-50" midClass="text-teal/10" backClass="text-sand-200/70" />

      {/* Surf lessons */}
      <section className="py-16 sm:py-24 lg:py-28">
        <Container className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
          <div className="reveal reveal-left relative [perspective:1400px]">
            <div className="relative overflow-hidden rounded-[2rem] shadow-lift transition-transform duration-700 hover:[transform:rotateY(2deg)_rotateX(1deg)] sm:rounded-[2.5rem] lg:[transform:rotateY(7deg)_rotateX(3deg)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/home/lesson-beach.webp"
                alt="Surf instructor coaching four beginners on teal and yellow soft-top surfboards on Weligama sand at sunrise"
                loading="eager"
                width={1024}
                height={576}
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
            <div className="float-slow absolute bottom-3 right-3 rounded-2xl bg-white/95 p-3.5 shadow-lift backdrop-blur sm:-bottom-6 sm:-right-4 sm:rounded-3xl sm:p-5">
              <p className="flex items-center gap-2 text-xs font-bold text-ocean sm:text-sm">
                <Clock className="h-4 w-4 text-sunset" aria-hidden="true" /> Daily lesson times
              </p>
              <p className="mt-0.5 text-[0.7rem] text-ink/65 sm:mt-1 sm:text-xs">Board, leash &amp; rash vest included</p>
            </div>
            <div aria-hidden="true" className="absolute -left-4 -top-4 -z-10 hidden h-36 w-36 rounded-[2rem] bg-sunset/20 sm:block" />
          </div>

          <div>
            <SectionHeading
              eyebrow="Surf lessons"
              title="Your first wave starts on the sand"
              intro="Weligama Bay's gentle, sandy-bottom waves make it one of Sri Lanka's best places to learn. Join a Beginner, Group, Intermediate or Private 1-to-1 lesson — or upgrade to a multi-day surf package."
            />
            <ul className="mt-7 space-y-3 sm:mt-8">
              {singleLessons.map((l) => (
                <li key={l.id} className="reveal">
                  <Link
                    href={`/booking/?service=lesson&session=${l.slug}`}
                    className="btn-wave btn-wave-light group flex items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-soft ring-1 ring-ocean/8 hover:shadow-lift sm:p-5"
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-display text-base font-bold text-ocean sm:text-lg">{l.name}</span>
                      <span className="block text-xs text-ink/60 sm:text-sm">
                        {l.groupSize} · {l.level}
                      </span>
                    </span>
                    <span className="shrink-0 text-right">
                      <span className="block font-display text-base font-bold text-sunset sm:text-lg">
                        {formatLKR(l.pricePerPerson)}
                      </span>
                      <span className="text-[0.7rem] text-ink/55 sm:text-xs">per person</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <ButtonLink href="/surf-lessons/" variant="secondary" className="w-full sm:w-auto">
                All lessons &amp; packages <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
              <ButtonLink href="/booking/?service=lesson&tab=package" variant="ghost" className="w-full border border-ocean/15 sm:w-auto">
                View surf packages
              </ButtonLink>
            </div>
          </div>
        </Container>
      </section>

      <WaveDivider bgClass="bg-sand-50" fillClass="text-sand" midClass="text-sand-200/70" backClass="text-teal/10" />

      {/* Full Weligama Beach Experience: Sunrise, Sun Beds, King Coconut & Sunset */}
      <section id="experience" className="scroll-mt-24 bg-sand py-16 sm:py-24 lg:py-28">
        <Container>
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <SectionHeading
              eyebrow="The Salty Waves vibe"
              title={
                <>
                  More than surfing — <span className="text-teal">the full beach day</span>
                </>
              }
              intro="Enjoy sunrise surfs, shaded sun beds, ice-cold fresh king coconuts, and golden sunsets overlooking Taprobane Island — all in one relaxed spot."
            />
            <ButtonLink href="/gallery/" variant="secondary" className="w-full sm:w-auto lg:self-auto">
              See beach photos <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
          </div>

          <div className="mt-10 grid gap-5 sm:mt-14 sm:grid-cols-2 lg:grid-cols-4">
            {beachExperiences.map((item) => (
              <TiltCard key={item.title} max={7} className="reveal rounded-[1.75rem]">
                <article className="group flex h-full flex-col overflow-hidden rounded-[1.75rem] bg-white shadow-soft ring-1 ring-ocean/6 transition-shadow hover:shadow-lift">
                  <div className="relative aspect-[4/3] overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.image}
                      alt={item.alt}
                      loading="eager"
                      width={768}
                      height={576}
                      className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 ${item.imgPos}`}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-ocean/60 via-transparent to-transparent" />
                    <span className="absolute left-3.5 top-3.5 rounded-full bg-ocean-950/75 px-3 py-1 text-[0.7rem] font-bold uppercase tracking-wider text-white">
                      {item.tag}
                    </span>
                    <span className="absolute bottom-3.5 left-3.5 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white text-sunset shadow-soft">
                      <item.icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-5 sm:p-6">
                    <h3 className="text-xl font-bold text-ocean">{item.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink/70">{item.text}</p>
                  </div>
                </article>
              </TiltCard>
            ))}
          </div>

          <div className="reveal mt-8 flex flex-col items-start justify-between gap-4 rounded-3xl bg-white p-6 shadow-soft ring-1 ring-ocean/8 sm:flex-row sm:items-center sm:px-8">
            <div className="flex items-start gap-3.5">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-sunset/12 text-sunset">
                <Sparkles className="h-5 w-5" aria-hidden="true" />
              </span>
              <p className="text-sm leading-relaxed text-ink/80 sm:text-base">
                <strong className="text-ocean">Free sun bed &amp; king coconut perks:</strong> Every multi-day surf
                package includes 1 hour of free sun bed time every day plus a fresh cool king coconut &amp; water — or
                drop by anytime from 6:30 AM to 6:30 PM.
              </p>
            </div>
            <ButtonLink href="/booking/?service=lesson&tab=package" size="sm" className="w-full shrink-0 sm:w-auto">
              Explore packages <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
          </div>
        </Container>
      </section>

      <WaveDivider bgClass="bg-sand" fillClass="text-ocean-950" midClass="text-teal/35" backClass="text-teal-400/20" />

      {/* Why us + 3D gallery stack */}
      <section className="grain relative overflow-hidden bg-ocean-950 py-16 text-white sm:py-24 lg:py-28">
        <div aria-hidden="true" className="ocean-caustics pointer-events-none absolute -inset-12 opacity-45" />
        <Container className="relative grid items-center gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          <div>
            <SectionHeading light eyebrow="Why Salty Waves" title="Made for travellers who just want to surf" />
            <div className="mt-8 grid gap-4 sm:mt-10 sm:grid-cols-2 sm:gap-5">
              {why.map((w) => (
                <div key={w.title} className="reveal card-hover rounded-3xl border border-white/12 bg-white/[0.05] p-5 backdrop-blur-sm hover:border-white/25 hover:bg-white/[0.09] sm:p-6">
                  <w.icon className="h-6 w-6 text-sunset sm:h-7 sm:w-7" aria-hidden="true" />
                  <h3 className="mt-3.5 text-lg font-bold sm:mt-4">{w.title}</h3>
                  <p className="mt-1.5 text-sm text-white/70">{w.text}</p>
                </div>
              ))}
            </div>
          </div>

          <div
            className="relative mx-auto h-[21rem] w-full max-w-xl [perspective:1600px] sm:h-[28rem] lg:h-[34rem] lg:max-w-none"
            aria-label="Photo highlights"
            role="group"
          >
            {[
              {
                src: "/images/gallery/shopfront-sign.webp",
                alt: "Salty Waves Weligama signboard on Beach Road with waves behind",
                pos: "object-center",
                cls: "left-0 top-6 w-[64%] [transform:rotateY(12deg)_rotateZ(-3deg)] sm:[transform:rotateY(18deg)_rotateZ(-4deg)_translateZ(-60px)]",
              },
              {
                src: "/images/gallery/tourists-softboards-thumbsup.webp",
                alt: "Two smiling surfers giving thumbs up with teal 8'6\" softboards at sunrise",
                pos: "object-[50%_28%]",
                cls: "right-0 top-0 w-[52%] [transform:rotateY(-12deg)_rotateZ(3deg)] sm:[transform:rotateY(-16deg)_rotateZ(3deg)_translateZ(-20px)]",
              },
              {
                src: "/images/gallery/beach-rack-sunrise.webp",
                alt: "Wooden surfboard rack and rash vests overlooking Taprobane Island at pink sunrise",
                pos: "object-[50%_72%]",
                cls: "bottom-2 left-[14%] w-[68%] [transform:rotateX(6deg)] sm:bottom-0 sm:left-[18%] sm:w-[64%] sm:[transform:rotateX(10deg)_translateZ(40px)]",
              },
            ].map((img) => (
              <figure
                key={img.src}
                className={`reveal reveal-scale absolute overflow-hidden rounded-[1.5rem] border-2 border-white/15 shadow-[0_30px_70px_-20px_rgb(0_0_0/0.65)] transition-transform duration-700 hover:z-10 hover:[transform:none] sm:rounded-[2rem] sm:border-4 ${img.cls}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={img.src}
                  alt={img.alt}
                  loading="eager"
                  width={800}
                  height={600}
                  className={`aspect-[4/3] w-full object-cover ${img.pos}`}
                />
              </figure>
            ))}
            <ButtonLink href="/gallery/" size="sm" className="absolute bottom-0 right-1 z-20 sm:-bottom-4 sm:right-4">
              Open gallery <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
          </div>
        </Container>
      </section>

      <WaveDivider bgClass="bg-ocean-950" fillClass="text-sand-50" midClass="text-teal/35" backClass="text-teal-400/20" />

      {/* Reviews */}
      <section className="py-16 sm:py-24 lg:py-28">
        <Container>
          <div className="flex flex-col items-start justify-between gap-5 lg:flex-row lg:items-end">
            <SectionHeading eyebrow="Reviews" title="Happy surfers, salty smiles" />
            <div className="flex flex-wrap gap-2.5 sm:gap-3">
              <ButtonLink href={business.social.google} external variant="light" size="sm">
                Review us on Google
              </ButtonLink>
              <ButtonLink href={business.social.tripadvisor} external variant="light" size="sm">
                Tripadvisor
              </ButtonLink>
            </div>
          </div>
          <div className="mt-10 grid gap-6 sm:mt-12 md:grid-cols-3">
            {reviews.map((r) => (
              <figure
                key={r.name}
                className="reveal card-hover relative flex flex-col rounded-[2rem] bg-white p-6 shadow-soft ring-1 ring-ocean/5 hover:shadow-lift sm:p-7"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex gap-0.5 text-sunset" role="img" aria-label={`${r.rating} out of 5 stars`}>
                    {Array.from({ length: r.rating }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-current" aria-hidden="true" />
                    ))}
                  </div>
                  {!r.approved && <PlaceholderBadge label="Sample" />}
                </div>
                <blockquote className="mt-4 flex-1 text-base leading-relaxed text-ink/80 sm:mt-5 sm:text-lg">
                  “{r.text}”
                </blockquote>
                <figcaption className="mt-5 flex items-center gap-3 sm:mt-6">
                  <span
                    aria-hidden="true"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-teal to-ocean font-bold text-white sm:h-11 sm:w-11"
                  >
                    {r.name.replace("Sample — ", "")[0]}
                  </span>
                  <span>
                    <span className="block font-bold text-ocean">{r.name}</span>
                    <span className="text-xs text-ink/55 sm:text-sm">{r.origin}</span>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </Container>
      </section>

      <WaveDivider bgClass="bg-sand-50" fillClass="text-sand" midClass="text-sand-200/70" backClass="text-teal/10" />

      {/* FAQ + Location */}
      <section className="bg-sand py-16 sm:py-24 lg:py-28">
        <Container className="grid gap-12 lg:grid-cols-2 lg:gap-14">
          <div>
            <SectionHeading eyebrow="FAQ" title="Good to know" />
            <div className="mt-8 space-y-3 sm:mt-10">
              {homeFaqs.map((f) => (
                <details
                  key={f.q}
                  className="reveal group rounded-2xl bg-white shadow-soft ring-1 ring-ocean/5 transition-shadow hover:shadow-lift open:ring-teal/30"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-4 font-display text-base font-bold text-ocean sm:p-5 sm:text-lg [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <ChevronDown
                      className="h-5 w-5 shrink-0 text-teal transition-transform group-open:rotate-180"
                      aria-hidden="true"
                    />
                  </summary>
                  <p className="px-4 pb-4 text-sm leading-relaxed text-ink/75 sm:px-5 sm:pb-5 sm:text-base">{f.a}</p>
                </details>
              ))}
            </div>
            <Link href="/faq/" className="mt-6 inline-flex items-center gap-2 font-bold text-teal hover:underline">
              All questions <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <div>
            <SectionHeading eyebrow="Find us" title="On the sand in Weligama" />
            <div className="reveal reveal-right mt-7 overflow-hidden rounded-[2rem] shadow-lift ring-1 ring-ocean/10 sm:mt-8">
              <iframe
                src={business.mapsEmbed}
                title="Map showing Salty Waves on Weligama Beach"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-64 w-full border-0 sm:h-72"
              />
            </div>
            <div className="mt-5 grid gap-4 sm:mt-6 sm:grid-cols-2">
              <div className="rounded-2xl bg-white p-5 shadow-soft">
                <MapPin className="h-5 w-5 text-sunset" aria-hidden="true" />
                <p className="mt-2 font-bold text-ocean">{business.address.street}</p>
                <p className="text-sm text-ink/60">
                  {business.address.locality} {business.address.postalCode}, {business.address.countryName}
                </p>
              </div>
              <div className="rounded-2xl bg-white p-5 shadow-soft">
                <Clock className="h-5 w-5 text-sunset" aria-hidden="true" />
                <p className="mt-2 font-bold text-ocean">{business.hours.display}</p>
                <p className="text-sm text-ink/60">Times are Sri Lanka time</p>
              </div>
            </div>
            <PlaceholderBadge className="mt-4" label="Exact GPS pin — owner to confirm" />
          </div>
        </Container>
      </section>

      <WaveDivider bgClass="bg-sand" fillClass="text-sand-50" midClass="text-teal/10" backClass="text-sand-200/70" />

      {/* Final living ocean CTA */}
      <CtaBand
        title="Catch the sunrise. Stay for the sunset."
        subtitle="Rent a board, book a surf lesson, or unwind on our shaded sun beds with a fresh cool king coconut on Weligama Bay."
      />
    </>
  );
}
