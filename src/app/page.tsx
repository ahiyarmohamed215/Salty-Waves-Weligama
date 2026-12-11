import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  ChevronDown,
  Clock,
  MapPin,
  MessageCircle,
  Package,
  Send,
  Sparkles,
  Star,
  Sunrise,
  Users,
  Waves,
  HeartHandshake,
  BadgeCheck,
} from "lucide-react";
import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { HomeHero } from "@/components/home/HomeHero";
import { Container, PlaceholderBadge, SectionHeading } from "@/components/ui/Primitives";
import { ButtonLink } from "@/components/ui/Button";
import { TiltCard } from "@/components/ui/TiltCard";
import { BoardArt } from "@/components/boards/BoardArt";
import { WaveDivider } from "@/components/ui/WaveDivider";
import { OceanPulse } from "@/components/ui/OceanPulse";
import { PalmDecor } from "@/components/ui/PalmDecor";
import { CtaBand } from "@/components/ui/CtaBand";
import { boards, categoryBlurbs, categoryLabels, minRate, stockedCategories } from "@/data/boards";
import { lessons } from "@/data/lessons";
import { faqs } from "@/data/faqs";
import { reviews } from "@/data/reviews";
import { business } from "@/data/business";
import { packageHighlights, periodConfig } from "@/data/pricing";
import { formatLKR } from "@/lib/pricing";
import { cn } from "@/lib/utils";
import type { RentalPeriod } from "@/types/board";

export const metadata: Metadata = {
  title: { absolute: "Surfboard Rental Weligama, Sri Lanka | Salty Waves" },
  description:
    "Rent a surfboard in Weligama with Salty Waves. Explore boards, flexible rental packages, beginner beach surf sessions and easy WhatsApp booking.",
  alternates: { canonical: "/" },
  openGraph: {
    url: "/",
    title: "Surfboard Rental Weligama, Sri Lanka | Salty Waves",
    description: "Explore boards, flexible rental packages and easy WhatsApp booking on Weligama Bay.",
    images: [{ url: "/images/og/og-default.jpg", width: 1200, height: 630, alt: "Weligama Bay at sunset" }],
  },
};

const services = [
  {
    title: "Surfboard Rentals",
    text: "Softboards, mid-lengths, longboards, fish and shortboards — hourly, daily or weekly. Leash included with every board.",
    href: "/surfboard-rental-weligama/",
    cta: "Browse the fleet",
    image: "/images/home/rental-rack.webp",
    alt: "Salty Waves wooden surfboard rack and rash vests under beach trees overlooking Taprobane Island at sunrise",
    imgPos: "object-[50%_74%]",
    icon: Package,
  },
  {
    title: "Beach Surf Sessions",
    text: "Never surfed before? Start on the sand with safety and pop-up practice, then catch whitewash with a coach close by.",
    href: "/surf-lessons/",
    cta: "See sessions",
    image: "/images/home/lesson-beach.webp",
    alt: "Surf instructor coaching four beginner surfers standing on teal and yellow softboards on Weligama Beach at sunrise",
    imgPos: "object-center",
    icon: Users,
  },
  {
    title: "Holiday Rental Packages",
    text: "Staying a while? Keep a board all week at our best rate and surf Weligama, Mirissa and the south coast on your own schedule.",
    href: "/pricing/",
    cta: "View packages",
    image: "/images/gallery/beach-sunrise-cabanas.webp",
    alt: "Turquoise beach cabanas and teal rental surfboards on Weligama Bay at pink sunrise",
    imgPos: "object-[50%_68%]",
    icon: Sunrise,
  },
];

const steps = [
  { icon: Waves, title: "Choose your board", text: "Browse the fleet or tap “Help me choose” and we'll recommend one." },
  { icon: CalendarDays, title: "Pick date & time", text: "Hourly, daily or weekly — see your estimated price instantly." },
  { icon: Send, title: "Send your enquiry", text: "By WhatsApp or email. We confirm availability and the final price." },
  { icon: Sparkles, title: "Collect & surf", text: "Pick up on Weligama Beach, pay in person and paddle out." },
];

const why = [
  { icon: BadgeCheck, title: "Well-kept boards", text: "Boards are checked, cleaned and waxed between rentals." },
  { icon: HeartHandshake, title: "Clear, fair prices", text: "Simple per-board rates in LKR. No hidden extras or surprise fees." },
  { icon: MapPin, title: "Right on the beach", text: "Collect your board steps away from Weligama's gentle beach break." },
  { icon: MessageCircle, title: "Friendly local crew", text: "Ask us anything on WhatsApp — sizes, conditions or the best tide." },
];

const periods: RentalPeriod[] = ["hourly", "daily", "weekly"];

export default function HomePage() {
  const cats = stockedCategories();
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
                "Surfboard rentals",
                "Beach surf sessions",
                "Down South Sri Lanka",
                "Softboards",
                "Longboards",
                "Weekly packages",
                "Weligama Bay",
                "Pay on collection",
                "WhatsApp booking",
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
              intro="Whether you're a first-timer on holiday or an experienced surfer travelling light, we'll get you in the water fast."
            />
            <ButtonLink href="/booking/" variant="secondary" className="w-full sm:w-auto lg:self-auto">
              Start an enquiry <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
          </div>
          <div className="mt-10 grid gap-6 sm:mt-14 md:grid-cols-3">
            {services.map((s, i) => (
              <TiltCard key={s.title} className="reveal rounded-[2rem]" max={7}>
                <article className="relative flex h-full flex-col overflow-hidden rounded-[2rem] bg-white shadow-soft ring-1 ring-ocean/5 transition-shadow hover:shadow-lift">
                  <div className="parallax-wrap relative h-52 sm:h-60">
                    <div className="parallax-media h-full w-full">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={s.image}
                        alt={s.alt}
                        loading="eager"
                        width={800}
                        height={600}
                        className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-110 ${s.imgPos}`}
                      />
                    </div>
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

      {/* Rolling ocean transition into fleet */}
      <WaveDivider bgClass="bg-sand-50" fillClass="text-ocean" midClass="text-teal/35" backClass="text-teal-400/20" />

      {/* Board categories — 3D floating boards */}
      <section className="grain relative overflow-hidden bg-ocean py-16 text-white sm:py-24 lg:py-28">
        <div aria-hidden="true" className="ocean-caustics pointer-events-none absolute -inset-12 opacity-65" />
        <PalmDecor side="left" className="pointer-events-none absolute -left-14 top-10 hidden h-72 w-64 text-white/[0.05] md:block" />
        <PalmDecor side="right" className="pointer-events-none absolute -right-10 bottom-10 h-60 w-52 text-white/[0.06] sm:h-72 sm:w-64" />

        <Container className="relative">
          <SectionHeading
            light
            center
            eyebrow="The fleet"
            title="Find your perfect board"
            intro="From soft, stable foamies for your first wave to responsive shortboards for the reef. Every board comes with a leash."
          />
          <div className="mt-12 grid grid-cols-2 gap-3.5 sm:mt-16 sm:gap-6 lg:grid-cols-5">
            {cats.map((cat, i) => {
              const sample = boards.find((b) => b.category === cat)!;
              const from = Math.min(...boards.filter((b) => b.category === cat).map((b) => b.rates.hourly));
              const isOddLast = i === cats.length - 1 && cats.length % 2 === 1;
              return (
                <TiltCard
                  key={cat}
                  max={14}
                  className={cn("reveal rounded-[1.5rem] sm:rounded-[1.75rem]", isOddLast && "col-span-2 lg:col-span-1")}
                >
                  <Link
                    href={`/surfboard-rental-weligama/?type=${cat}`}
                    className="group relative flex h-full flex-col items-center rounded-[1.5rem] border border-white/12 bg-white/[0.07] p-3.5 pb-5 text-center backdrop-blur-md transition-colors hover:bg-white/[0.14] sm:rounded-[1.75rem] sm:p-4 sm:pb-6 lg:[transform-style:preserve-3d]"
                  >
                    <div
                      className={cn(
                        "relative flex aspect-[3/4] w-full items-center justify-center overflow-hidden rounded-[1.1rem] bg-white/[0.04] bg-cover bg-center ring-1 ring-white/12 sm:rounded-[1.25rem] lg:[transform-style:preserve-3d]",
                        isOddLast && "mx-auto max-w-[200px] lg:max-w-none",
                      )}
                      style={sample.image ? { backgroundImage: `url(${sample.image})` } : undefined}
                    >
                      {sample.image ? (
                        <>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={sample.image}
                            alt={`${categoryLabels[cat]} surfboard rental preview — ${sample.name} on Weligama Beach`}
                            loading="eager"
                            decoding="sync"
                            className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                          />
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ocean/35 via-transparent to-transparent"
                          />
                        </>
                      ) : (
                        <>
                          <div aria-hidden="true" className="absolute inset-x-6 bottom-3 h-4 rounded-[50%] bg-black/35 blur-md" />
                          <BoardArt
                            category={cat}
                            art={sample.art}
                            className="tilt-pop float-slow mx-auto h-[84%] w-auto drop-shadow-[0_25px_25px_rgb(0_0_0/0.35)]"
                          />
                        </>
                      )}
                    </div>
                    <h3 className="mt-4 text-lg font-bold sm:mt-5 sm:text-xl" style={{ animationDelay: `${i * -1.2}s` }}>
                      {categoryLabels[cat]}
                    </h3>
                    <p className="mt-1 text-xs text-white/70 sm:text-sm">{categoryBlurbs[cat]}</p>
                    <p className="mt-3 text-xs font-bold text-sunset sm:mt-4 sm:text-sm">from {formatLKR(from)}/hr</p>
                  </Link>
                </TiltCard>
              );
            })}
          </div>
          <div className="mt-10 flex flex-col justify-center gap-3 sm:mt-12 sm:flex-row">
            <ButtonLink href="/surfboard-rental-weligama/" variant="light">
              View all boards <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
            <ButtonLink href="/booking/?board=help-me-choose" variant="outline-light">
              Help me choose
            </ButtonLink>
          </div>
        </Container>
      </section>

      <WaveDivider bgClass="bg-ocean" fillClass="text-sand-50" midClass="text-teal-400/30" backClass="text-teal/40" />

      {/* Packages */}
      <section className="py-16 sm:py-24 lg:py-28">
        <Container>
          <div className="flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-end">
            <SectionHeading
              eyebrow="Rental packages"
              title="Simple, flexible pricing"
              intro="Per board, in Sri Lankan Rupees. Rent for an hour, a day or your whole stay."
            />
            <PlaceholderBadge label="Example rates — owner to confirm" />
          </div>
          <div className="mt-10 grid gap-6 sm:mt-14 lg:grid-cols-3">
            {periods.map((p) => {
              const popular = p === "daily";
              return (
                <TiltCard key={p} max={6} className="reveal rounded-[2rem]">
                  <div
                    className={
                      popular
                        ? "relative flex h-full flex-col rounded-[2rem] bg-ocean p-7 text-white shadow-lift sm:p-8"
                        : "relative flex h-full flex-col rounded-[2rem] bg-white p-7 shadow-soft ring-1 ring-ocean/5 sm:p-8"
                    }
                  >
                    {popular && (
                      <span className="tilt-pop absolute -top-3 right-6 rounded-full bg-sunset px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-white shadow-soft sm:right-8">
                        Most popular
                      </span>
                    )}
                    <h3 className={popular ? "text-xl font-bold text-teal-200" : "text-xl font-bold text-teal"}>
                      {periodConfig[p].label}
                    </h3>
                    <p className="mt-4">
                      <span className="text-sm opacity-65">from </span>
                      <span className="font-display text-4xl font-bold sm:text-5xl">{formatLKR(minRate(p))}</span>
                      <span className="opacity-65"> / {periodConfig[p].unit}</span>
                    </p>
                    <ul className="mt-6 flex-1 space-y-3 text-sm sm:text-base">
                      {packageHighlights[p].map((h) => (
                        <li key={h} className="flex items-start gap-3">
                          <Check className="mt-0.5 h-5 w-5 shrink-0 text-sunset" aria-hidden="true" />
                          <span className={popular ? "text-white/90" : "text-ink/75"}>{h}</span>
                        </li>
                      ))}
                    </ul>
                    <ButtonLink href={`/booking/?period=${p}`} variant={popular ? "primary" : "secondary"} className="mt-8 w-full">
                      Enquire {periodConfig[p].label.toLowerCase()}
                    </ButtonLink>
                  </div>
                </TiltCard>
              );
            })}
          </div>
          <p className="mt-8 text-center text-sm text-ink/60">
            Estimate example: 2 boards × 2 hours × {formatLKR(1000)} = {formatLKR(4000)}.{" "}
            <Link href="/pricing/" className="font-semibold text-teal underline underline-offset-4">
              See full price list
            </Link>
          </p>
        </Container>
      </section>

      <WaveDivider bgClass="bg-sand-50" fillClass="text-sand" midClass="text-sand-200/70" backClass="text-teal/10" />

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
            An enquiry is not a confirmed reservation — we check availability and confirm the final price manually. No online payment required.
          </p>
        </Container>
      </section>

      <WaveDivider bgClass="bg-sand" fillClass="text-sand-50" midClass="text-teal/10" backClass="text-sand-200/70" />

      {/* Surf sessions */}
      <section className="py-16 sm:py-24 lg:py-28">
        <Container className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
          <div className="reveal reveal-left relative [perspective:1400px]">
            <div className="parallax-wrap relative rounded-[2rem] shadow-lift transition-transform duration-700 hover:[transform:rotateY(2deg)_rotateX(1deg)] sm:rounded-[2.5rem] lg:[transform:rotateY(7deg)_rotateX(3deg)]">
              <div className="parallax-media h-full w-full">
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
            </div>
            <div className="float-slow absolute bottom-3 right-3 rounded-2xl bg-white/95 p-3.5 shadow-lift backdrop-blur sm:-bottom-6 sm:-right-4 sm:rounded-3xl sm:p-5">
              <p className="flex items-center gap-2 text-xs font-bold text-ocean sm:text-sm">
                <Clock className="h-4 w-4 text-sunset" aria-hidden="true" /> Sessions from 2 hours
              </p>
              <p className="mt-0.5 text-[0.7rem] text-ink/65 sm:mt-1 sm:text-xs">Softboard, leash &amp; rash vest included</p>
            </div>
            <div aria-hidden="true" className="absolute -left-4 -top-4 -z-10 hidden h-36 w-36 rounded-[2rem] bg-sunset/20 sm:block" />
          </div>

          <div>
            <SectionHeading
              eyebrow="Learn on the beach"
              title="Your first wave starts on the sand"
              intro="Weligama Bay's gentle, sandy-bottom waves make it one of Sri Lanka's best places to learn. Our relaxed beach sessions cover safety, paddling and pop-ups before you head into the whitewater."
            />
            <ul className="mt-7 space-y-3 sm:mt-8">
              {lessons.slice(0, 3).map((l) => (
                <li key={l.id} className="reveal">
                  <Link
                    href={`/booking/?service=lesson&session=${l.slug}`}
                    className="btn-wave btn-wave-light group flex items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-soft ring-1 ring-ocean/8 hover:shadow-lift sm:p-5"
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-display text-base font-bold text-ocean sm:text-lg">{l.name}</span>
                      <span className="block text-xs text-ink/60 sm:text-sm">
                        {l.durationHours}h · {l.groupSize} · {l.level}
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
                All surf sessions <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
              <PlaceholderBadge label="Sessions & prices — owner to confirm" />
            </div>
          </div>
        </Container>
      </section>

      <WaveDivider bgClass="bg-sand-50" fillClass="text-ocean-950" midClass="text-teal/35" backClass="text-teal-400/20" />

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
            ].map((img, idx) => (
              <figure
                key={img.src}
                className={`reveal reveal-scale parallax-wrap absolute rounded-[1.5rem] border-2 border-white/15 shadow-[0_30px_70px_-20px_rgb(0_0_0/0.65)] transition-transform duration-700 hover:z-10 hover:[transform:none] sm:rounded-[2rem] sm:border-4 ${img.cls}`}
              >
                <div
                  className="parallax-media h-full w-full"
                  style={
                    {
                      "--pm-from": idx === 1 ? "4%" : "-4.5%",
                      "--pm-to": idx === 1 ? "-4%" : "4.5%",
                    } as CSSProperties
                  }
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
                </div>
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
      <CtaBand />
    </>
  );
}
