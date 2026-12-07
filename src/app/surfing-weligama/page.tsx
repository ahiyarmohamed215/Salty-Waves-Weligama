import Link from "next/link";
import { ArrowRight, Calendar, Compass, MapPin, ShieldAlert, Sun, Train, Waves } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { Container, SectionHeading } from "@/components/ui/Primitives";
import { TiltCard } from "@/components/ui/TiltCard";
import { CtaBand } from "@/components/ui/CtaBand";
import { WaveDivider } from "@/components/ui/WaveDivider";
import { JsonLd } from "@/components/seo/JsonLd";
import { articleJsonLd } from "@/components/content/articleJsonLd";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Surfing in Weligama, Sri Lanka — Local Guide",
  description:
    "Everything tourists need to know about surfing Weligama Bay: best season, nearby breaks, choosing a board size, surf etiquette and how to get here.",
  path: "/surfing-weligama/",
});

const spots = [
  {
    name: "Weligama Bay (Main Beach Break)",
    level: "Beginner – Intermediate",
    bottom: "Sandy bottom",
    desc: "A wide, curving bay with mellow, forgiving peaks that stretch for kilometres. Ideal for first-time surfers on softboards and relaxed longboard glides.",
  },
  {
    name: "Mirissa (short ride east)",
    level: "Intermediate",
    bottom: "Reef / point",
    desc: "A scenic right-hand reef break just a quick tuk-tuk hop down the coast. Best checked with local advice on tide and swell direction.",
  },
  {
    name: "Midigama (west along the coast)",
    level: "Intermediate – Advanced",
    bottom: "Reef breaks",
    desc: "Home to several well-known south-coast reef peaks for surfers comfortable paddling out past the bay and reading reef tides.",
  },
  {
    name: "Ahangama & Kabalana (west)",
    level: "All levels (spot dependent)",
    bottom: "Beach & reef",
    desc: "Offers both exposed beach-break peaks and reef spots for travellers exploring further along Matara Road.",
  },
];

const sizeGuide = [
  { exp: "First-timer / Beginner", weight: "Under 65 kg", board: "7'6\" – 8'0\" Softboard", link: "/surfboard-rental-weligama/softboard-8ft/" },
  { exp: "First-timer / Beginner", weight: "65 – 90+ kg", board: "8'0\" – 9'0\" Softboard", link: "/surfboard-rental-weligama/softboard-9ft/" },
  { exp: "Catching green waves", weight: "Most riders", board: "7'2\" Mid-length", link: "/surfboard-rental-weligama/midlength-7ft2/" },
  { exp: "Trimming & cruising", weight: "Most riders", board: "9'2\" Classic Longboard", link: "/surfboard-rental-weligama/longboard-9ft2/" },
  { exp: "Intermediate turning", weight: "Light – Medium", board: "5'8\" Twin Fish", link: "/surfboard-rental-weligama/fish-5ft8/" },
  { exp: "Experienced surfer", weight: "Experienced", board: "6'0\" Shortboard", link: "/surfboard-rental-weligama/shortboard-6ft/" },
];

const etiquette = [
  "Never drop in — the surfer closest to the breaking peak has priority.",
  "Hold on to your board when passing through whitewater; never throw it near other surfers.",
  "Always wear your leash in crowded bay areas and keep spacing around beginners.",
  "Paddle wide of the breaking wave rather than straight up the middle of the lineup.",
  "Respect local surfers, stay cheerful in the water and give space to fishing boats.",
];

export default function SurfingWeligamaPage() {
  return (
    <>
      <JsonLd
        data={articleJsonLd({
          headline: "Surfing in Weligama, Sri Lanka — Local Guide",
          description:
            "A practical visitor guide to surfing Weligama Bay: seasons, nearby breaks, choosing your rental board size, etiquette and getting there.",
          path: "/surfing-weligama/",
          datePublished: "2026-12-03",
        })}
      />

      <PageHero
        eyebrow="Local guide"
        title="Surfing in Weligama"
        intro="Warm tropical water, a sandy crescent bay and gentle rolling peelers — here is everything you need to plan your surf sessions on Sri Lanka's south coast."
        crumbs={[{ name: "Weligama Guide", path: "/surfing-weligama/" }]}
        aside={
          <div className="rounded-3xl border border-white/15 bg-white/10 p-6 backdrop-blur-md">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal-200">Quick links</p>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <a href="#seasons" className="text-white/90 hover:text-sunset hover:underline">1. Surf seasons &amp; weather</a>
              </li>
              <li>
                <a href="#spots" className="text-white/90 hover:text-sunset hover:underline">2. Weligama &amp; nearby spots</a>
              </li>
              <li>
                <a href="#sizes" className="text-white/90 hover:text-sunset hover:underline">3. Choosing a board size</a>
              </li>
              <li>
                <a href="#etiquette" className="text-white/90 hover:text-sunset hover:underline">4. Safety &amp; surf etiquette</a>
              </li>
              <li>
                <a href="#getting-there" className="text-white/90 hover:text-sunset hover:underline">5. Getting to Weligama</a>
              </li>
            </ul>
          </div>
        }
      />

      {/* Seasons */}
      <section id="seasons" className="scroll-mt-24 py-16 sm:py-24">
        <Container>
          <SectionHeading
            eyebrow="Seasons"
            title="When is the best time to surf?"
            intro="Weligama's sheltered bay picks up gentle surf nearly year-round, with two distinct seasonal patterns."
          />
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <TiltCard max={6} className="rounded-[2rem]">
              <div className="h-full rounded-[2rem] bg-ocean p-8 text-white shadow-lift">
                <Sun className="h-8 w-8 text-sunset" aria-hidden="true" />
                <p className="mt-4 text-xs font-bold uppercase tracking-[0.2em] text-teal-200">November – April</p>
                <h3 className="mt-1 text-3xl font-bold">Main dry season</h3>
                <p className="mt-3 leading-relaxed text-white/80">
                  The most popular months on the south coast. Expect bright skies, lighter offshore or glassy early
                  mornings and consistent, clean waves suited to both beginners and cruising longboarders.
                </p>
                <p className="mt-4 text-xs text-white/65">
                  Tip: Dawn sessions (around 07:00–09:30) usually bring the calmest winds and cooler sun.
                </p>
              </div>
            </TiltCard>
            <TiltCard max={6} className="rounded-[2rem]">
              <div className="h-full rounded-[2rem] bg-white p-8 shadow-soft ring-1 ring-ocean/8">
                <Calendar className="h-8 w-8 text-teal" aria-hidden="true" />
                <p className="mt-4 text-xs font-bold uppercase tracking-[0.2em] text-teal">May – October</p>
                <h3 className="mt-1 text-3xl font-bold text-ocean">Southwest monsoon</h3>
                <p className="mt-3 leading-relaxed text-ink/75">
                  Stronger onshore winds and larger swells roll in, along with passing tropical showers. Quieter
                  lineups, and sheltered corners of Weligama Bay still remain surfable for learners on calmer days.
                </p>
                <p className="mt-4 text-xs text-ink/55">
                  Tip: Check daily wind and tide conditions before paddling out — we&apos;re happy to share a quick update.
                </p>
              </div>
            </TiltCard>
          </div>
        </Container>
      </section>

      <WaveDivider bgClass="bg-sand-50" fillClass="text-sand" midClass="text-sand-200/70" backClass="text-teal/10" />

      {/* Spots */}
      <section id="spots" className="scroll-mt-24 bg-sand py-16 sm:py-24">
        <Container>
          <SectionHeading
            eyebrow="Where to paddle out"
            title="Weligama Bay & nearby breaks"
            intro="Base yourself in Weligama and easily reach neighbouring south-coast towns for variety as your surfing progresses."
          />
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {spots.map((s) => (
              <article key={s.name} className="reveal rounded-3xl bg-white p-7 shadow-soft ring-1 ring-ocean/5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-teal/12 px-3 py-1 text-xs font-bold text-teal">
                    <Waves className="h-3.5 w-3.5" aria-hidden="true" /> {s.level}
                  </span>
                  <span className="text-xs font-semibold text-ink/55">{s.bottom}</span>
                </div>
                <h3 className="mt-4 text-2xl font-bold text-ocean">{s.name}</h3>
                <p className="mt-2 leading-relaxed text-ink/75">{s.desc}</p>
              </article>
            ))}
          </div>
          <p className="mt-6 text-sm text-ink/65">
            Looking to stay in one spot for your trip? A{" "}
            <Link href="/pricing/" className="font-bold text-teal underline underline-offset-4">
              daily or weekly board rental
            </Link>{" "}
            gives you the freedom to chase the cleanest morning tide.
          </p>
        </Container>
      </section>

      <WaveDivider bgClass="bg-sand" fillClass="text-sand-50" midClass="text-teal/10" backClass="text-sand-200/70" />

      {/* Size table */}
      <section id="sizes" className="scroll-mt-24 py-16 sm:py-24">
        <Container>
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow="Board sizing"
              title="Quick surfboard size guide"
              intro="A bigger, higher-volume board catches more waves and makes learning much more fun. Start with extra float if you're between sizes."
            />
            <Link
              href="/surfboard-rental-weligama/"
              className="inline-flex items-center gap-1.5 font-bold text-sunset hover:underline"
            >
              Browse all boards <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          {/* Mobile size-guide cards */}
          <div className="mt-7 grid gap-3 sm:grid-cols-2 md:hidden">
            {sizeGuide.map((row) => (
              <Link
                key={`${row.exp}-${row.weight}`}
                href={row.link}
                className="btn-wave btn-wave-light flex flex-col justify-between rounded-2xl bg-white p-4 shadow-soft ring-1 ring-ocean/8"
              >
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-ink/55">{row.weight}</p>
                  <p className="mt-0.5 text-sm font-semibold text-ocean">{row.exp}</p>
                </div>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <span className="font-display text-base font-bold text-teal">{row.board}</span>
                  <span className="text-xs font-bold text-sunset">View →</span>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-8 hidden overflow-hidden rounded-3xl bg-white shadow-soft ring-1 ring-ocean/8 md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] border-collapse text-left text-sm">
                <caption className="visually-hidden">Suggested surfboard size by experience and rider weight</caption>
                <thead>
                  <tr className="bg-ocean text-white">
                    <th scope="col" className="px-6 py-4 font-display text-xs font-bold uppercase tracking-wider">Experience</th>
                    <th scope="col" className="px-4 py-4 font-display text-xs font-bold uppercase tracking-wider">Approx. weight</th>
                    <th scope="col" className="px-4 py-4 font-display text-xs font-bold uppercase tracking-wider">Suggested board</th>
                    <th scope="col" className="px-6 py-4 text-right font-display text-xs font-bold uppercase tracking-wider">Inspect</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ocean/8">
                  {sizeGuide.map((row) => (
                    <tr key={`${row.exp}-${row.weight}`} className="hover:bg-sand-50">
                      <td className="px-6 py-4 font-semibold text-ocean">{row.exp}</td>
                      <td className="px-4 py-4 text-ink/75">{row.weight}</td>
                      <td className="px-4 py-4 font-bold text-teal">{row.board}</td>
                      <td className="px-6 py-4 text-right">
                        <Link href={row.link} className="font-bold text-sunset hover:underline">
                          View board →
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Container>
      </section>

      <WaveDivider bgClass="bg-sand-50" fillClass="text-sand" midClass="text-sand-200/70" backClass="text-teal/10" />

      {/* Etiquette & Getting there */}
      <section className="bg-sand py-16 sm:py-24">
        <Container className="grid gap-10 lg:grid-cols-2">
          <div id="etiquette" className="scroll-mt-24 rounded-3xl bg-white p-8 shadow-soft">
            <h2 className="flex items-center gap-2.5 text-3xl font-bold text-ocean">
              <ShieldAlert className="h-7 w-7 text-sunset" aria-hidden="true" /> Safety &amp; surf etiquette
            </h2>
            <ul className="mt-5 space-y-3 text-sm leading-relaxed text-ink/80">
              {etiquette.map((rule) => (
                <li key={rule} className="flex items-start gap-3">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-teal" aria-hidden="true" />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-sm text-ink/65">
              Never surfed before? Check our{" "}
              <Link href="/surf-lessons/" className="font-bold text-teal underline underline-offset-4">
                beginner beach surf sessions
              </Link>{" "}
              for a relaxed safety briefing and sand practice first.
            </p>
          </div>

          <div id="getting-there" className="scroll-mt-24 rounded-3xl bg-white p-8 shadow-soft">
            <h2 className="flex items-center gap-2.5 text-3xl font-bold text-ocean">
              <Compass className="h-7 w-7 text-teal" aria-hidden="true" /> Getting to Weligama
            </h2>
            <ul className="mt-5 space-y-4 text-sm leading-relaxed text-ink/80">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-sunset" aria-hidden="true" />
                <div>
                  <strong className="text-ocean">From Colombo Airport (CMB):</strong> Typically around 2.5–3 hours by
                  car via the Southern Expressway (E01), depending on traffic.
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Train className="mt-0.5 h-5 w-5 shrink-0 text-sunset" aria-hidden="true" />
                <div>
                  <strong className="text-ocean">Coastal train &amp; buses:</strong> Weligama sits on the scenic
                  southern coastal line connecting Colombo Fort, Galle and Matara.
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Waves className="mt-0.5 h-5 w-5 shrink-0 text-sunset" aria-hidden="true" />
                <div>
                  <strong className="text-ocean">From Galle Fort:</strong> Roughly 30 km southeast along Matara Road —
                  an easy morning taxi, bus or scooter ride.
                </div>
              </li>
            </ul>
            <div className="mt-6 flex flex-wrap gap-4 text-sm">
              <Link href="/blog/" className="font-bold text-teal underline underline-offset-4">
                Read more articles on our blog →
              </Link>
              <Link href="/contact/" className="font-bold text-sunset underline underline-offset-4">
                Location &amp; map →
              </Link>
            </div>
          </div>
        </Container>
      </section>

      <WaveDivider bgClass="bg-sand" fillClass="text-sand-50" midClass="text-teal/10" backClass="text-sand-200/70" />

      <CtaBand
        title="Ready to surf Weligama Bay?"
        subtitle="Send a quick board rental or beach session enquiry — no online payment needed."
      />
    </>
  );
}
