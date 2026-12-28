import { Clock, UserRound } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { Container, SectionHeading } from "@/components/ui/Primitives";
import { TiltCard } from "@/components/ui/TiltCard";
import { CtaBand } from "@/components/ui/CtaBand";
import { WaveDivider } from "@/components/ui/WaveDivider";
import { ButtonLink } from "@/components/ui/Button";
import { business } from "@/data/business";
import { teamMembers } from "@/data/team";
import { aboutPageJsonLd, breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";

export const metadata = pageMetadata({
  title: "About Salty Waves Weligama",
  description:
    "Meet Achi, Tharushi, Sanji and Dila at Salty Waves Weligama — surfboard rentals, coached surf lessons and multi-day surf packages right on Weligama Bay, Sri Lanka.",
  path: "/about/",
});

const values = [
  {
    num: "01",
    title: "Cared-for equipment",
    text: "Every board is rinsed, checked for dings and paired with a solid leash before it goes back on the rack.",
  },
  {
    num: "02",
    title: "Honest, clear LKR rates",
    text: "Flat hourly (LKR 1,000) and full-day (LKR 5,000) board rentals, clear lesson rates and zero online booking fees.",
  },
  {
    num: "03",
    title: "Matched to the bay",
    text: "Weligama is famous for mellow, sandy-bottom peaks. Our fleet and lessons are tailored to the waves right out front.",
  },
  {
    num: "04",
    title: "Respect for the ocean",
    text: "We encourage reef-safe sunscreen, keeping the sand clean and sharing the lineup politely with locals and visitors alike.",
  },
];

export default function AboutPage() {
  return (
    <>
      <JsonLd data={aboutPageJsonLd()} />
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "About", path: "/about/" }])} />
      <PageHero
        eyebrow="Our story"
        title="Boards, lessons & good vibes on Weligama Bay"
        intro="Founded by Achi and Tharushi right on Beach Road — a laid-back Weligama Bay home for sunrise surfs, surf lessons, shaded sun beds, fresh cool king coconuts, and golden sunsets."
        crumbs={[{ name: "About", path: "/about/" }]}
        aside={
          <div className="overflow-hidden rounded-3xl border border-white/15 shadow-lift">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/gallery/shopfront-sign.webp"
              alt="Salty Waves Weligama signboard surrounded by green trees along Beach Road with Weligama Bay behind"
              width={1024}
              height={609}
              className="aspect-[16/10] w-full object-cover"
            />
          </div>
        }
      />

      {/* Story section */}
      <section className="py-16 sm:py-24">
        <Container className="grid items-center gap-12 lg:grid-cols-[1.15fr_1fr]">
          <div>
            <SectionHeading
              eyebrow="Who we are"
              title="Simple surfboard hire & lessons for every level"
            />
            <div className="reveal mt-6 space-y-4 text-lg leading-relaxed text-ink/75">
              <p>
                Founded by <strong>Achi</strong> and <strong>Tharushi</strong>, {business.name} focuses on what
                visiting surfers in Weligama actually need: well-cared-for boards at clear flat LKR rates, friendly
                guidance on the sand, and supportive surf lessons for every level.
              </p>
              <p>
                Whether you&apos;re catching sunrise whitewater, taking a surf lesson, stretching out on a shaded sun
                bed with an ice-cold fresh king coconut, or staying until sunset facing Taprobane Island — our crew
                keeps everything easy, safe and welcoming.
              </p>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/booking/" variant="secondary">
                Book a board or lesson
              </ButtonLink>
              <ButtonLink href="/surf-lessons/" variant="ghost" className="border border-ocean/15">
                Lessons &amp; packages
              </ButtonLink>
            </div>
          </div>

          <div className="reveal reveal-right relative">
            <div className="parallax-wrap rounded-[2rem] shadow-lift">
              <div className="parallax-media h-full w-full">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/gallery/happy-surfers-crew.webp"
                  alt="Smiling visiting surfers posing with our welcoming crew outside the Salty Waves wooden beach hut"
                  loading="eager"
                  width={766}
                  height={1024}
                  className="aspect-[4/3] w-full object-cover object-[50%_20%]"
                />
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-sand px-5 py-4 text-sm">
              <span className="inline-flex items-center gap-2 font-bold text-ocean">
                <Clock className="h-4 w-4 text-sunset" aria-hidden="true" /> {business.hours.display}
              </span>
              <span className="text-xs font-semibold text-teal">Beach Road, Weligama</span>
            </div>
          </div>
        </Container>
      </section>

      <WaveDivider bgClass="bg-sand-50" fillClass="text-sand" midClass="text-sand-200/70" backClass="text-teal/10" />

      {/* Values */}
      <section className="bg-sand py-16 sm:py-24">
        <Container>
          <SectionHeading
            center
            eyebrow="What matters to us"
            title="How we look after boards & guests"
          />
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((v) => (
              <TiltCard key={v.title} max={8} className="reveal rounded-[1.75rem]">
                <div className="h-full rounded-[1.75rem] bg-white p-7 shadow-soft ring-1 ring-ocean/6">
                  <span className="font-mono text-xs font-bold tracking-[0.18em] text-sunset">{v.num}</span>
                  <h3 className="mt-4 text-xl font-bold text-ocean">{v.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink/70">{v.text}</p>
                </div>
              </TiltCard>
            ))}
          </div>
        </Container>
      </section>

      <WaveDivider bgClass="bg-sand" fillClass="text-sand-50" midClass="text-teal/10" backClass="text-sand-200/70" />

      {/* Meet the owners & crew */}
      <section id="team" className="py-16 sm:py-24">
        <Container>
          <SectionHeading
            eyebrow="Ownership & team"
            title="Meet the owners & crew on the beach"
            intro="Founded and owned by Achi and Tharushi, with crew member Sanji and surf instructor Dila — we're on Beach Road every day."
          />
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {teamMembers.map((member) => (
              <TiltCard key={member.id} max={7} className="reveal rounded-[2rem]">
                <article
                  id={member.id}
                  itemScope
                  itemType="https://schema.org/Person"
                  className="flex h-full flex-col rounded-[2rem] bg-white p-6 shadow-soft ring-1 ring-ocean/8"
                >
                  <div className="relative flex aspect-[4/4] items-center justify-center overflow-hidden rounded-2xl bg-sand text-teal/65">
                    {member.photo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={member.photo}
                        alt={member.photoAlt ?? `${member.name} — ${member.role} at Salty Waves Weligama`}
                        itemProp="image"
                        loading="eager"
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-2 text-center">
                        <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-ocean/8 text-ocean">
                          <UserRound className="h-8 w-8" aria-hidden="true" />
                        </span>
                        <span className="text-[0.7rem] font-semibold uppercase tracking-wider text-ink/45">
                          Photo coming soon
                        </span>
                      </div>
                    )}
                  </div>
                  <p itemProp="jobTitle" className="mt-5 text-xs font-bold uppercase tracking-wider text-sunset">
                    {member.role}
                  </p>
                  <h3 itemProp="name" className="mt-1 text-xl font-bold text-ocean">
                    {member.name}
                  </h3>
                  <p itemProp="description" className="mt-2 flex-1 text-sm leading-relaxed text-ink/70">
                    {member.bio}
                  </p>
                </article>
              </TiltCard>
            ))}
          </div>
        </Container>
      </section>

      <CtaBand />
    </>
  );
}
