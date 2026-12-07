import { ArrowRight, ChevronDown, ShieldCheck, Wallet, MessageCircle, Waves } from "lucide-react";
import { Hero3D } from "@/components/three/Hero3D";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Primitives";
import { OceanPulse } from "@/components/ui/OceanPulse";
import { WaveDivider } from "@/components/ui/WaveDivider";
import { formatLKR } from "@/lib/pricing";
import { minRate } from "@/data/boards";

const trust = [
  { icon: ShieldCheck, label: "Leash included" },
  { icon: Wallet, label: "Pay at collection" },
  { icon: MessageCircle, label: "Quick WhatsApp replies" },
  { icon: Waves, label: "Beginner surf sessions" },
];

export function HomeHero() {
  return (
    <section className="relative isolate flex min-h-[100svh] items-center overflow-hidden pb-28 pt-24 text-white sm:pb-32 sm:pt-32 lg:pb-28">
      <Hero3D poster="/images/home/hero-weligama.webp" posterAlt="Surfer riding a wave in Weligama Bay at sunset" />
      {/* legibility gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-[5] bg-[linear-gradient(105deg,rgb(10_36_39/0.9)_0%,rgb(10_36_39/0.62)_45%,rgb(10_36_39/0.12)_78%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-[5] h-52 bg-gradient-to-t from-ocean-950/80 to-transparent"
      />

      <Container>
        <div className="max-w-2xl">
          <div className="mb-5 flex flex-wrap items-center gap-2 sm:mb-6">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-ocean-950/40 px-3.5 py-1.5 text-[0.7rem] font-bold uppercase tracking-[0.18em] text-white/95 backdrop-blur-md sm:px-4 sm:text-xs">
              <span className="h-2 w-2 shrink-0 rounded-full bg-sunset shadow-[0_0_12px_#EE7845]" aria-hidden="true" />
              Weligama Bay · Sri Lanka
            </p>
            <span className="hidden sm:inline-flex">
              <OceanPulse compact light />
            </span>
          </div>

          <h1 className="text-[2.95rem] font-bold leading-[0.94] tracking-tight [text-shadow:0_4px_30px_rgb(10_36_39/0.48)] sm:text-7xl lg:text-8xl">
            Good waves.
            <br />
            <span className="text-gradient-sunset">Great boards.</span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-white/88 sm:mt-7 sm:text-xl">
            Surfboard rentals and beginner-friendly beach surf sessions, right on the sand in Weligama. Pick your board,
            send a quick enquiry, and paddle out into warm Indian Ocean swells.
          </p>

          {/* Compact mobile price chip */}
          <p className="mt-4 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-white/20 bg-ocean-950/40 px-4 py-1.5 text-xs font-semibold text-white backdrop-blur-md xl:hidden">
            <span>Rentals from</span>
            <strong className="font-display text-sm font-bold text-amber-200">{formatLKR(minRate("hourly"))}/hr</strong>
            <span className="text-white/75">· per board</span>
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:flex-wrap">
            <ButtonLink href="/booking/" size="lg" className="w-full sm:w-auto">
              Rent a Board <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </ButtonLink>
            <ButtonLink href="/surfboard-rental-weligama/" variant="outline-light" size="lg" className="w-full sm:w-auto">
              Explore Boards
            </ButtonLink>
          </div>

          <ul className="mt-8 grid max-w-xl grid-cols-2 gap-x-4 gap-y-2.5 text-xs text-white/88 sm:mt-10 sm:flex sm:flex-wrap sm:gap-x-6 sm:gap-y-3 sm:text-sm">
            {trust.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-2">
                <Icon className="h-4 w-4 shrink-0 text-sunset" aria-hidden="true" />
                <span>{label}</span>
              </li>
            ))}
          </ul>
        </div>
      </Container>

      {/* floating glass price card on wide desktop */}
      <div className="float-slow absolute bottom-28 right-8 hidden rounded-3xl border border-white/25 bg-ocean-950/40 p-5 shadow-lift backdrop-blur-xl xl:block">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal-200">Rentals from</p>
        <p className="mt-1 font-display text-4xl font-bold">{formatLKR(minRate("hourly"))}</p>
        <p className="text-sm text-white/75">per board · per hour</p>
      </div>

      <a
        href="#services"
        className="absolute bottom-14 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1 text-xs font-semibold uppercase tracking-[0.25em] text-white/75 hover:text-white lg:flex"
      >
        Scroll
        <ChevronDown className="float-slow h-5 w-5" aria-hidden="true" />
      </a>

      {/* Living gentle shore wave transitioning smoothly into the sunset marquee */}
      <WaveDivider
        overlay="bottom"
        heightClass="h-10 sm:h-14 lg:h-16"
        fillClass="text-sunset"
        midClass="text-amber-300/25"
        backClass="text-teal-200/20"
      />
    </section>
  );
}
