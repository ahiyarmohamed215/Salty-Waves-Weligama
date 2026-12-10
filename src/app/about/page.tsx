import { HeartHandshake, Leaf, ShieldCheck, Sparkles, UserRound, Waves } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { Container, PlaceholderBadge, SectionHeading } from "@/components/ui/Primitives";
import { TiltCard } from "@/components/ui/TiltCard";
import { CtaBand } from "@/components/ui/CtaBand";
import { WaveDivider } from "@/components/ui/WaveDivider";
import { ButtonLink } from "@/components/ui/Button";
import { business } from "@/data/business";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "About Salty Waves Weligama",
  description:
    "Meet Salty Waves — a rental-first surfboard hire spot on Weligama Bay, Sri Lanka. Honest LKR pricing, cared-for boards and local wave knowledge.",
  path: "/about/",
});

const values = [
  {
    icon: ShieldCheck,
    title: "Cared-for equipment",
    text: "Every board is rinsed, checked for dings and paired with a solid leash before it goes back on the rack.",
  },
  {
    icon: HeartHandshake,
    title: "Honest, clear terms",
    text: "Straightforward hourly, daily and weekly prices in LKR. Manual confirmation with zero hidden deposits or online fees.",
  },
  {
    icon: Waves,
    title: "Matched to the bay",
    text: "Weligama is famous for mellow, sandy-bottom peaks. Our fleet focuses on boards that actually catch waves here.",
  },
  {
    icon: Leaf,
    title: "Respect for the ocean",
    text: "We encourage reef-safe sunscreen, keeping the sand clean and sharing the lineup politely with locals and visitors alike.",
  },
];

// Placeholder slots — NEVER invent real-sounding names, years in business or awards before owner approval.
const teamPlaceholders = [
  { role: "Owner / Founder", name: "Owner name — to be supplied", bio: "Short personal story and genuine portrait photograph to be approved by the owner." },
  { role: "Beach & Board Crew", name: "Crew member — to be supplied", bio: "Helps visitors pick board sizes, checks leashes/fins and shares daily tide tips." },
  { role: "Surf Session Partner (Optional)", name: "Instructor details — to be confirmed", bio: "Confirm whether beach sessions are delivered in-house or via referred independent local instructors." },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="Our story"
        title="Rental-first, right on Weligama Bay"
        intro="Built for travellers who want a clean, reliable surfboard on the sand without the hassle — plus honest local tips on tides, board sizes and south-coast breaks."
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
            <div className="mb-4">
              <PlaceholderBadge label="Draft business story — owner to approve" />
            </div>
            <SectionHeading
              eyebrow="Who we are"
              title="Simple surfboard hire, made for every level"
            />
            <div className="reveal mt-6 space-y-4 text-lg leading-relaxed text-ink/75">
              <p>
                {business.name} focuses on what most visiting surfers in Weligama actually need: a good board at a fair
                LKR rate, a quick WhatsApp message to check what&apos;s ready, and friendly advice when choosing the
                right length and volume.
              </p>
              <p>
                Whether you&apos;re catching your very first whitewater waves on a soft-top foamie, trimming a classic
                longboard at sunrise, or travelling light with a twin fish or shortboard for the nearby reefs, we keep
                the pickup process relaxed and transparent.
              </p>
              <p className="text-base text-ink/60">
                Note: Replace these paragraphs with the owner&apos;s verified story, founding year and genuine beach
                photographs before launching to production.
              </p>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/surfboard-rental-weligama/" variant="secondary">
                Explore the boards
              </ButtonLink>
              <ButtonLink href="/contact/" variant="ghost" className="border border-ocean/15">
                Find us on the beach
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
                  loading="lazy"
                  decoding="async"
                  width={766}
                  height={1024}
                  className="aspect-[4/3] w-full object-cover object-[50%_20%]"
                />
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-sand px-5 py-4 text-sm">
              <span className="inline-flex items-center gap-2 font-bold text-ocean">
                <Sparkles className="h-4 w-4 text-sunset" aria-hidden="true" /> {business.hours.display}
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
                <div className="h-full rounded-[1.75rem] bg-white p-7 shadow-soft">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-teal/12 text-teal">
                    <v.icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 text-xl font-bold text-ocean">{v.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink/70">{v.text}</p>
                </div>
              </TiltCard>
            ))}
          </div>
        </Container>
      </section>

      <WaveDivider bgClass="bg-sand" fillClass="text-sand-50" midClass="text-teal/10" backClass="text-sand-200/70" />

      {/* Team placeholders */}
      <section className="py-16 sm:py-24">
        <Container>
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow="The crew"
              title="Meet the people on the beach"
              intro="Real names, bios and portrait photographs will be added here once provided and approved by the owner."
            />
            <PlaceholderBadge label="Placeholder team profiles" />
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {teamPlaceholders.map((m) => (
              <article
                key={m.role}
                className="flex flex-col rounded-[2rem] border border-dashed border-ocean/20 bg-white p-7 shadow-soft"
              >
                <div className="flex aspect-[4/3] items-center justify-center rounded-2xl bg-sand text-teal/60">
                  <UserRound className="h-14 w-14" aria-hidden="true" />
                </div>
                <p className="mt-5 text-xs font-bold uppercase tracking-wider text-sunset">{m.role}</p>
                <h3 className="mt-1 text-xl font-bold text-ocean">{m.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink/65">{m.bio}</p>
              </article>
            ))}
          </div>
        </Container>
      </section>

      <CtaBand />
    </>
  );
}
