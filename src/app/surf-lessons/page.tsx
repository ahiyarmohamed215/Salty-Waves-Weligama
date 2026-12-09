import { ArrowRight, Check, Clock, Info, ShieldCheck, Sun, Users, Waves } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { Container, PlaceholderBadge, SectionHeading } from "@/components/ui/Primitives";
import { ButtonLink } from "@/components/ui/Button";
import { TiltCard } from "@/components/ui/TiltCard";
import { CtaBand } from "@/components/ui/CtaBand";
import { WaveDivider } from "@/components/ui/WaveDivider";
import { lessons } from "@/data/lessons";
import { business } from "@/data/business";
import { formatLKR } from "@/lib/pricing";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Beach Surf Learning Sessions in Weligama",
  description:
    "Relaxed beginner beach surf sessions on Weligama Bay, Sri Lanka. Practice pop-ups on the sand before catching gentle whitewater with board and leash included.",
  path: "/surf-lessons/",
});

const timeline = [
  {
    step: "01",
    title: "Meet on the sand",
    time: "First 15 min",
    icon: Sun,
    text: "Get fitted with the right soft-top board and leash, apply reef-safe sunscreen and walk through Weligama Bay safety basics.",
  },
  {
    step: "02",
    title: "Beach pop-up practice",
    time: "Next 20 min",
    icon: Users,
    text: "Lie on your board on the sand to dial in paddling posture, standing stance and safe falling technique before touching the water.",
  },
  {
    step: "03",
    title: "Whitewater waves",
    time: "Remaining session",
    icon: Waves,
    text: "Head into waist-deep, sandy-bottom whitewash to catch your first rolling waves with tips between rides.",
  },
];

export default function SurfLessonsPage() {
  return (
    <>
      <PageHero
        eyebrow="Learn on the beach"
        title="Beach surf sessions in Weligama"
        intro="Travelling to Sri Lanka and hoping to stand up on your first wave? Start with calm sand practice and gentle sandy-bottom whitewater."
        crumbs={[{ name: "Surf Sessions", path: "/surf-lessons/" }]}
        aside={
          <div className="overflow-hidden rounded-3xl border border-white/15 shadow-lift">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/home/lesson-beach.webp"
              alt="Instructor demonstrating surf stance to four beginner tourists on teal and yellow soft-top boards on Weligama beach at sunrise"
              width={1024}
              height={576}
              className="aspect-[16/10] w-full object-cover"
            />
          </div>
        }
      >
        <div className="flex flex-wrap items-center gap-3">
          <ButtonLink href="/booking/?service=lesson" size="lg">
            Request a session <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </ButtonLink>
          <PlaceholderBadge
            label="Pending owner confirmation"
            className="border-sunset/70 bg-sunset/20 text-white"
          />
        </div>
      </PageHero>

      {/* Owner approval transparency note honoring SRS Section 01/02 */}
      <section className="pt-12">
        <Container>
          <div className="reveal flex items-start gap-3.5 rounded-3xl border border-dashed border-sunset/50 bg-sunset/8 p-5 text-sm text-ink/85 sm:p-6">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-sunset-600" aria-hidden="true" />
            <div>
              <p className="font-bold text-ocean">Note before publishing (SRS requirement)</p>
              <p className="mt-1 leading-relaxed text-ink/75">
                Salty Waves operates primarily as a surfboard rental business. The beach learning sessions below are
                illustrative placeholders — before going live, the owner must confirm whether sessions are offered
                directly, arranged via referred independent local instructors, or removed.
              </p>
            </div>
          </div>
        </Container>
      </section>

      {/* Session cards */}
      <section className="py-16 sm:py-24">
        <Container>
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow="Session options"
              title="Pick the format that suits you"
              intro="All session times are in Sri Lanka time (Asia/Colombo). Softboard and leash are included with every booking."
            />
            <PlaceholderBadge label="Example rates — owner to confirm" />
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {lessons.map((session, idx) => {
              const featured = idx === 0;
              return (
                <TiltCard key={session.id} max={6} className="reveal rounded-[2rem]">
                  <article
                    className={
                      featured
                        ? "relative flex h-full flex-col rounded-[2rem] bg-ocean p-8 text-white shadow-lift"
                        : "relative flex h-full flex-col rounded-[2rem] bg-white p-8 shadow-soft ring-1 ring-ocean/8"
                    }
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={
                          featured
                            ? "rounded-full bg-sunset px-3.5 py-1 text-xs font-bold text-white"
                            : "rounded-full bg-teal/12 px-3.5 py-1 text-xs font-bold text-teal"
                        }
                      >
                        {session.level}
                      </span>
                      <span className={featured ? "text-xs font-semibold text-white/75" : "text-xs font-semibold text-ink/60"}>
                        {session.durationHours}h · {session.groupSize}
                      </span>
                    </div>

                    <h3 className="mt-5 text-3xl font-bold">{session.name}</h3>
                    <p className={featured ? "mt-2 text-white/80" : "mt-2 text-ink/75"}>{session.description}</p>

                    <div className="mt-6 flex items-baseline gap-2">
                      <span className={featured ? "font-display text-4xl font-bold text-sunset" : "font-display text-4xl font-bold text-ocean"}>
                        {formatLKR(session.pricePerPerson)}
                      </span>
                      <span className={featured ? "text-sm text-white/70" : "text-sm text-ink/60"}>per person</span>
                    </div>

                    <ul className="mt-6 flex-1 space-y-2.5 text-sm">
                      {session.includes.map((inc) => (
                        <li key={inc} className="flex items-start gap-2.5">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-sunset" aria-hidden="true" />
                          <span className={featured ? "text-white/90" : "text-ink/80"}>{inc}</span>
                        </li>
                      ))}
                    </ul>

                    <div
                      className={
                        featured
                          ? "mt-6 flex flex-wrap items-center gap-2 border-t border-white/12 pt-5 text-xs text-white/75"
                          : "mt-6 flex flex-wrap items-center gap-2 border-t border-ocean/8 pt-5 text-xs text-ink/60"
                      }
                    >
                      <Clock className="h-3.5 w-3.5 text-sunset" aria-hidden="true" />
                      <span>Typical start times:</span>
                      {session.startTimes.map((t) => (
                        <span
                          key={t}
                          className={
                            featured
                              ? "rounded-full bg-white/12 px-2.5 py-0.5 font-semibold text-white"
                              : "rounded-full bg-sand px-2.5 py-0.5 font-semibold text-ocean"
                          }
                        >
                          {t}
                        </span>
                      ))}
                    </div>

                    <ButtonLink
                      href={`/booking/?service=lesson&session=${session.slug}`}
                      variant={featured ? "primary" : "secondary"}
                      className="mt-7 w-full"
                    >
                      Request this session <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </ButtonLink>
                  </article>
                </TiltCard>
              );
            })}
          </div>
        </Container>
      </section>

      <WaveDivider bgClass="bg-sand-50" fillClass="text-sand" midClass="text-sand-200/70" backClass="text-teal/10" />

      {/* How a session flows */}
      <section className="bg-sand py-16 sm:py-24">
        <Container>
          <SectionHeading
            center
            eyebrow="What to expect"
            title="Inside a typical 2-hour beach session"
            intro="No rush, no pressure — just clear pointers on the sand and plenty of water time in Weligama's forgiving bay."
          />

          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {timeline.map((item) => (
              <TiltCard key={item.step} max={8} className="reveal rounded-[2rem]">
                <div className="flex h-full flex-col rounded-[2rem] bg-white p-7 shadow-soft">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-teal to-ocean text-white shadow-soft">
                      <item.icon className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <span className="font-display text-4xl font-bold text-ocean/15">{item.step}</span>
                  </div>
                  <p className="mt-5 text-xs font-bold uppercase tracking-wider text-sunset">{item.time}</p>
                  <h3 className="mt-1 text-2xl font-bold text-ocean">{item.title}</h3>
                  <p className="mt-2.5 leading-relaxed text-ink/75">{item.text}</p>
                </div>
              </TiltCard>
            ))}
          </div>

          <div className="mt-12 grid gap-6 rounded-3xl bg-white p-7 shadow-soft ring-1 ring-ocean/8 md:grid-cols-2 md:items-center md:p-9">
            <div>
              <h3 className="flex items-center gap-2 text-2xl font-bold text-ocean">
                <ShieldCheck className="h-6 w-6 text-teal" aria-hidden="true" /> What to bring
              </h3>
              <ul className="mt-4 grid gap-2.5 text-sm text-ink/80 sm:grid-cols-2">
                {["Swimwear & towel", "Zinc / reef-safe sunscreen", "Drinking water", "Basic swimming confidence"].map(
                  (it) => (
                    <li key={it} className="flex items-center gap-2">
                      <Check className="h-4 w-4 shrink-0 text-sunset" aria-hidden="true" /> {it}
                    </li>
                  ),
                )}
              </ul>
            </div>
            <div className="rounded-2xl bg-sand-50 p-5 text-sm text-ink/75">
              <p className="font-bold text-ocean">Already comfortable paddling out?</p>
              <p className="mt-1">
                Skip the coached session and rent a board hourly, daily or weekly right from our rack ({business.hours.display}).
              </p>
              <ButtonLink href="/surfboard-rental-weligama/" variant="secondary" size="sm" className="mt-4">
                Browse rental boards <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
            </div>
          </div>
        </Container>
      </section>

      <WaveDivider bgClass="bg-sand" fillClass="text-sand-50" midClass="text-teal/10" backClass="text-sand-200/70" />

      <CtaBand
        title="Ready for your first Weligama wave?"
        subtitle="Send a session enquiry with your preferred date, start time and group size."
        primaryHref="/booking/?service=lesson"
        primaryLabel="Request a session"
        whatsappText="Hi Salty Waves! 🌊 I'd like to ask about a beginner beach surf session in Weligama."
      />
    </>
  );
}
