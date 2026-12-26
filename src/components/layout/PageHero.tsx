import type { CSSProperties, ReactNode } from "react";
import { Container, Eyebrow } from "@/components/ui/Primitives";
import { JsonLd } from "@/components/seo/JsonLd";
import { WaveDivider } from "@/components/ui/WaveDivider";
import { PalmDecor } from "@/components/ui/PalmDecor";
import { OceanPulse } from "@/components/ui/OceanPulse";
import { breadcrumbJsonLd } from "@/lib/seo";

/**
 * Inner-page hero with breadcrumbs (+ BreadcrumbList JSON-LD), shimmering ocean
 * caustics, swaying down-south coconut palms, sunlit spray dots and a 3-layer
 * rolling sea wave so every single page feels alive like Weligama Bay.
 */
export function PageHero({
  eyebrow,
  title,
  intro,
  crumbs,
  children,
  aside,
  compactMobile = false,
}: {
  eyebrow?: string;
  title: ReactNode;
  intro?: ReactNode;
  crumbs: { name: string; path: string }[];
  children?: ReactNode;
  aside?: ReactNode;
  compactMobile?: boolean;
}) {
  const all = [{ name: "Home", path: "/" }, ...crumbs];
  return (
    <section
      className={
        compactMobile
          ? "grain relative isolate overflow-hidden bg-ocean pb-12 pt-20 text-white sm:pb-28 sm:pt-36 lg:pb-32"
          : "grain relative isolate overflow-hidden bg-ocean pb-24 pt-24 text-white sm:pb-28 sm:pt-36 lg:pb-32"
      }
    >
      <JsonLd data={breadcrumbJsonLd(all)} />

      {/* Living ocean caustic depth layers + golden-hour sun glow */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="ocean-caustics absolute -inset-12" />
        <div className="float-slow absolute -right-24 -top-24 h-80 w-80 rounded-full bg-sunset/30 blur-3xl sm:h-96 sm:w-96" />
        <div className="float-slow absolute -bottom-24 left-1/4 h-72 w-72 rounded-full bg-teal/55 blur-3xl [animation-delay:-3s] sm:h-80 sm:w-80" />

        {/* Swaying Sri Lanka coastal coconut palms */}
        <PalmDecor
          side="right"
          className="absolute -right-8 top-6 h-56 w-52 text-white/[0.07] sm:h-72 sm:w-64 lg:-right-2 lg:top-8 lg:h-80 lg:w-72"
        />
        <PalmDecor
          side="left"
          className="absolute -left-14 bottom-12 hidden h-52 w-48 text-white/[0.05] md:block"
        />

        {/* Subtle drifting sea-spray light motes */}
        <span className="spray-float absolute left-[18%] top-[28%] h-2 w-2 rounded-full bg-amber-100/50 blur-[1px]" />
        <span className="spray-float absolute left-[62%] top-[22%] h-2.5 w-2.5 rounded-full bg-teal-200/45 blur-[1px] [animation-delay:-2.5s]" />
        <span className="spray-float absolute left-[78%] top-[56%] h-1.5 w-1.5 rounded-full bg-sunset/60 [animation-delay:-5s]" />
        <span className="spray-float absolute left-[38%] top-[68%] h-2 w-2 rounded-full bg-white/40 blur-[1px] [animation-delay:-3.8s]" />
      </div>

      <Container>
        <div style={{ "--d": "20ms" } as CSSProperties} className="hero-rise mb-5 hidden sm:flex sm:items-center">
          <OceanPulse compact light />
        </div>

        <div className="grid items-end gap-8 lg:grid-cols-[1.35fr_1fr] lg:gap-12">
          <div>
            {eyebrow && (
              <div style={{ "--d": "70ms" } as CSSProperties} className="hero-rise">
                <Eyebrow light hero>
                  {eyebrow}
                </Eyebrow>
              </div>
            )}
            <h1
              style={{ "--d": "135ms" } as CSSProperties}
              className={
                compactMobile
                  ? "hero-rise text-3xl font-bold leading-[1.05] sm:text-5xl md:text-6xl lg:text-7xl"
                  : "hero-rise text-4xl font-bold leading-[1.0] sm:text-5xl md:text-6xl lg:text-7xl"
              }
            >
              {title}
            </h1>
            {intro && (
              <p
                style={{ "--d": "210ms" } as CSSProperties}
                className={
                  compactMobile
                    ? "hero-rise mt-2.5 hidden max-w-2xl text-base leading-relaxed text-white/80 sm:mt-6 sm:block sm:text-lg"
                    : "hero-rise mt-4 max-w-2xl text-base leading-relaxed text-white/80 sm:mt-6 sm:text-lg"
                }
              >
                {intro}
              </p>
            )}
            {children && (
              <div style={{ "--d": "280ms" } as CSSProperties} className="hero-rise mt-6 sm:mt-8">
                {children}
              </div>
            )}
          </div>
          {aside && (
            <div
              style={{ "--d": "220ms" } as CSSProperties}
              className={compactMobile ? "hero-pop hidden min-w-0 lg:block" : "hero-pop min-w-0"}
            >
              {aside}
            </div>
          )}
        </div>
      </Container>

      {/* Living 3-layer rolling ocean swell */}
      <WaveDivider
        overlay="bottom"
        fillClass="text-sand-50"
        midClass="text-teal-400/35"
        backClass="text-teal/45"
      />
    </section>
  );
}
