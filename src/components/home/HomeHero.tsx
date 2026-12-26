import type { CSSProperties } from "react";
import { ArrowRight, ChevronDown, Droplets, ShieldCheck, Umbrella, Wallet, Waves } from "lucide-react";
import { HeroBeachBackdrop } from "@/components/home/HeroBeachBackdrop";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Primitives";
import { OceanPulse } from "@/components/ui/OceanPulse";
import { WaveDivider } from "@/components/ui/WaveDivider";
import { formatLKR } from "@/lib/pricing";
import { RENTAL_RATES } from "@/data/pricing";

const trust = [
  { icon: ShieldCheck, label: "Leash included" },
  { icon: Waves, label: "Lessons & packages" },
  { icon: Umbrella, label: "Beach sun beds" },
  { icon: Droplets, label: "Fresh cool king coconuts" },
  { icon: Wallet, label: "Pay on the beach" },
];

export function HomeHero() {
  return (
    <section className="relative isolate flex min-h-[100svh] flex-col overflow-hidden text-white lg:justify-center">
      <HeroBeachBackdrop />

      {/* Mobile legibility scrims: darken only the top sky and bottom sand so the centered surfboard & logo stay crystal clear */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-[5] h-[42%] bg-gradient-to-b from-ocean-950/75 via-ocean-950/35 to-transparent lg:hidden"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-[5] h-[38%] bg-gradient-to-t from-ocean-950/90 via-ocean-950/48 to-transparent lg:hidden"
      />

      {/* Desktop legibility scrim: soft directional charcoal shadow on the left while leaving the surfboard & logo on the right sunlit */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-[5] hidden bg-[linear-gradient(96deg,rgb(9_11_13/0.84)_0%,rgb(9_11_13/0.54)_34%,rgb(9_11_13/0.12)_52%,rgb(9_11_13/0)_64%)] lg:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-[5] hidden h-36 bg-gradient-to-t from-ocean-950/55 to-transparent lg:block"
      />

      {/* Responsive layout:
          - Mobile (< lg): split top (headline in sky) & bottom (CTAs near shoreline) around the centered logo surfboard
          - Desktop (lg+): balanced left column leaving the right-side surfboard completely uncovered */}
      <Container className="flex flex-1 flex-col justify-between pb-[calc(6.25rem+env(safe-area-inset-bottom,0px))] pt-[4.9rem] sm:pt-24 lg:flex-initial lg:justify-center lg:pb-24 lg:pt-28">
        <div className="mx-auto max-w-md text-center lg:mx-0 lg:max-w-xl lg:text-left">
          <div
            style={{ "--d": "40ms" } as CSSProperties}
            className="hero-rise mb-3.5 flex flex-wrap items-center justify-center gap-2 sm:mb-5 lg:justify-start"
          >
            <p className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-ocean-950/75 px-3.5 py-1 text-[0.68rem] font-bold uppercase tracking-[0.18em] text-white/95 sm:px-4 sm:py-1.5 sm:text-xs lg:bg-ocean-950/45 lg:backdrop-blur-md">
              <span aria-hidden="true" className="relative inline-flex h-2 w-2 shrink-0">
                <span className="live-pulse-ring hidden lg:block absolute inset-0 rounded-full bg-sunset" />
                <span className="relative h-2 w-2 rounded-full bg-sunset shadow-[0_0_10px_#C96A3F]" />
              </span>
              Weligama Bay · Sri Lanka
            </p>
            <span className="hidden lg:inline-flex">
              <OceanPulse compact light />
            </span>
          </div>

          <h1 className="text-[2.6rem] font-bold leading-[0.94] tracking-tight [text-shadow:0_4px_26px_rgb(9_11_13/0.58)] min-[400px]:text-[3rem] sm:text-6xl lg:text-7xl xl:text-[5.25rem]">
            <span style={{ "--d": "110ms" } as CSSProperties} className="hero-rise block">
              Good waves.
            </span>
            <span style={{ "--d": "195ms" } as CSSProperties} className="hero-rise text-gradient-sunset block">
              Great boards.
            </span>
          </h1>

          <p
            style={{ "--d": "280ms" } as CSSProperties}
            className="hero-rise mt-3 text-sm leading-relaxed text-white/90 [text-shadow:0_2px_14px_rgb(9_11_13/0.58)] sm:mt-4 sm:text-base lg:mt-6 lg:max-w-lg lg:text-lg"
          >
            Surfboard rentals, surf lessons, shaded sun beds, and fresh cool king coconuts — from sunrise waves to golden sunsets on Weligama Beach.
          </p>

          {/* Desktop CTAs & trust strip stay docked directly beneath the intro text */}
          <div className="hidden lg:block">
            <div style={{ "--d": "360ms" } as CSSProperties} className="hero-rise mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/booking/" size="lg">
                Book Now <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </ButtonLink>
              <ButtonLink href="/pricing/" variant="outline-light" size="lg">
                Prices &amp; Packages
              </ButtonLink>
            </div>
            <ul
              style={{ "--d": "440ms" } as CSSProperties}
              className="hero-rise mt-9 flex flex-wrap gap-x-6 gap-y-3 text-sm text-white/90 [text-shadow:0_1px_10px_rgb(9_11_13/0.65)]"
            >
              {trust.map(({ icon: Icon, label }) => (
                <li key={label} className="flex items-center gap-2">
                  <Icon className="h-4 w-4 shrink-0 text-sunset" aria-hidden="true" />
                  <span>{label}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Mobile bottom actions sit beneath the centered surfboard logo */}
        <div className="mx-auto flex w-full max-w-md flex-col items-center gap-2.5 lg:hidden">
          <p
            style={{ "--d": "240ms" } as CSSProperties}
            className="hero-rise inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-white/25 bg-ocean-950/80 px-3.5 py-1 text-xs font-semibold text-white"
          >
            <span>Rentals from</span>
            <strong className="font-display text-sm font-bold text-amber-200">{formatLKR(RENTAL_RATES.hourly)}/hr</strong>
            <span className="text-white/75">· leash included</span>
          </p>
          <div style={{ "--d": "330ms" } as CSSProperties} className="hero-rise grid w-full grid-cols-2 gap-2.5 pr-16 sm:pr-0">
            <ButtonLink href="/booking/" size="md" className="w-full px-3.5 text-sm">
              Book Now <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </ButtonLink>
            <ButtonLink href="/pricing/" variant="outline-light" size="md" className="w-full px-3 text-sm">
              Prices
            </ButtonLink>
          </div>
        </div>
      </Container>

      {/* Floating glass price card tucked to the far bottom-right on wide desktop (clear of surfboard) */}
      <div
        style={{ "--d": "460ms" } as CSSProperties}
        className="hero-pop absolute bottom-20 right-6 hidden rounded-3xl border border-white/25 bg-ocean-950/50 p-4 shadow-lift backdrop-blur-xl xl:block xl:right-8 xl:p-5"
      >
        <p className="text-[0.68rem] font-bold uppercase tracking-[0.2em] text-teal-200">Rentals from</p>
        <p className="mt-0.5 font-display text-3xl font-bold xl:text-4xl">{formatLKR(RENTAL_RATES.hourly)}</p>
        <p className="text-xs text-white/80">per board · per hour</p>
      </div>

      <a
        href="#services"
        style={{ "--d": "540ms" } as CSSProperties}
        className="hero-rise absolute bottom-14 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1 text-xs font-semibold uppercase tracking-[0.25em] text-white/80 [text-shadow:0_2px_10px_rgb(9_11_13/0.65)] hover:text-white lg:flex"
      >
        Scroll
        <ChevronDown className="float-slow h-5 w-5" aria-hidden="true" />
      </a>

      {/* Living gentle shore wave transitioning smoothly into the obsidian ink marquee */}
      <WaveDivider
        overlay="bottom"
        heightClass="h-9 sm:h-12 lg:h-14"
        fillClass="text-ocean-950"
        midClass="text-white/15"
        backClass="text-teal-400/20"
      />
    </section>
  );
}
