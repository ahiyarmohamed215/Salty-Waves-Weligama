import { ArrowRight, Check, Clock, Droplets, ShieldCheck, Sparkles, Sun, Umbrella, Users, Waves } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { Container, SectionHeading } from "@/components/ui/Primitives";
import { ButtonLink } from "@/components/ui/Button";
import { TiltCard } from "@/components/ui/TiltCard";
import { CtaBand } from "@/components/ui/CtaBand";
import { WaveDivider } from "@/components/ui/WaveDivider";
import { singleLessons, surfPackages } from "@/data/lessons";
import { business } from "@/data/business";
import { formatLKR } from "@/lib/pricing";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Surf Lessons & Multi-Day Surf Packages in Weligama",
  description:
    "Beginner, Group, Intermediate and Private 1-to-1 surf lessons plus 3, 5 and 7-day surf packages on Weligama Bay with instructor Dila. Board, leash and rash vest included.",
  path: "/surf-lessons/",
});

const timeline = [
  {
    step: "01",
    title: "Meet Dila on the sand",
    time: "First 10–15 min",
    icon: Sun,
    text: "Sign our quick beach safety agreement, get fitted with the right board, leash and rash vest, and cover Weligama Bay tide and safety basics.",
  },
  {
    step: "02",
    title: "Sand technique & stance",
    time: "Next 15 min",
    icon: Users,
    text: "Dial in paddling posture, pop-up motion and safe falling on the sand — or review wave positioning and turns for intermediate surfers.",
  },
  {
    step: "03",
    title: "Coached water session",
    time: "Remaining session",
    icon: Waves,
    text: "Head out into Weligama's warm sandy-bottom bay with hands-on tips between rides (1 hour for Beginner, 1.5 hours for Group, Intermediate & Private).",
  },
];

export default function SurfLessonsPage() {
  return (
    <>
      <PageHero
        eyebrow="Learn with Dila"
        title="Surf lessons & packages in Weligama"
        intro="Whether it's your very first whitewater wave or you're refining green-wave turns, our instructor Dila coaches Beginner, Group, Intermediate and Private 1-to-1 lessons right on Weligama Bay."
        crumbs={[{ name: "Surf Lessons", path: "/surf-lessons/" }]}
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
            Book a lesson <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </ButtonLink>
          <ButtonLink href="#packages" variant="outline-light" size="lg">
            3, 5 &amp; 7-Day Packages
          </ButtonLink>
        </div>
      </PageHero>

      {/* Single Lesson Cards */}
      <section className="py-16 sm:py-24">
        <Container>
          <SectionHeading
            eyebrow="Single surf lessons"
            title="Pick the lesson that fits your level"
            intro="All lesson times are in Sri Lanka time (Asia/Colombo). Surfboard, leash and rash vest are included with every lesson."
          />

          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {singleLessons.map((session) => {
              const featured = Boolean(session.featured);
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
                      <span
                        className={
                          featured ? "text-xs font-semibold text-white/75" : "text-xs font-semibold text-ink/60"
                        }
                      >
                        {session.durationHours} {session.durationHours === 1 ? "hour" : "hours"} · {session.groupSize}
                      </span>
                    </div>

                    <h3 className="mt-5 text-3xl font-bold">{session.name}</h3>
                    <p className={featured ? "mt-2 text-white/80" : "mt-2 text-ink/75"}>{session.description}</p>

                    <div className="mt-6 flex items-baseline gap-2">
                      <span
                        className={
                          featured
                            ? "font-display text-4xl font-bold text-sunset"
                            : "font-display text-4xl font-bold text-ocean"
                        }
                      >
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
                      Request {session.name} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </ButtonLink>
                  </article>
                </TiltCard>
              );
            })}
          </div>
        </Container>
      </section>

      <WaveDivider bgClass="bg-sand-50" fillClass="text-ocean" midClass="text-teal/35" backClass="text-teal-400/20" />

      {/* Multi-Day Surf Packages */}
      <section id="packages" className="grain relative scroll-mt-24 overflow-hidden bg-ocean py-16 text-white sm:py-24">
        <div aria-hidden="true" className="ocean-caustics pointer-events-none absolute -inset-12 opacity-50" />
        <Container className="relative">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
            <SectionHeading
              light
              eyebrow="Multi-day surf packages"
              title="Stay longer & progress faster"
              intro="Choose a 3, 5 or 7-day surf package with 1 coached surf lesson every day. Every package includes daily free sun bed time plus a refreshing king coconut and water."
            />
            <div className="flex flex-wrap gap-2 text-xs font-bold">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-teal-100">
                <Umbrella className="h-3.5 w-3.5 text-sunset" aria-hidden="true" /> 1h free sun bed every day
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-teal-100">
                <Droplets className="h-3.5 w-3.5 text-sunset" aria-hidden="true" /> Free king coconut &amp; water
              </span>
            </div>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {surfPackages.map((pkg) => {
              const popular = Boolean(pkg.featured);
              return (
                <TiltCard key={pkg.id} max={6} className="reveal rounded-[2rem]">
                  <article
                    className={
                      popular
                        ? "relative flex h-full flex-col rounded-[2rem] border-2 border-sunset bg-white p-8 text-ocean shadow-lift"
                        : "relative flex h-full flex-col rounded-[2rem] border border-white/15 bg-white/[0.08] p-8 text-white backdrop-blur-md"
                    }
                  >
                    {popular && (
                      <span className="tilt-pop absolute -top-3.5 right-7 inline-flex items-center gap-1 rounded-full bg-sunset px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-white shadow-soft">
                        <Sparkles className="h-3 w-3" aria-hidden="true" /> Most popular
                      </span>
                    )}
                    <p
                      className={
                        popular
                          ? "text-xs font-bold uppercase tracking-[0.2em] text-teal"
                          : "text-xs font-bold uppercase tracking-[0.2em] text-teal-200"
                      }
                    >
                      {pkg.days} days · 1 lesson/day
                    </p>
                    <h3 className="mt-2 text-3xl font-bold">{pkg.name}</h3>
                    <p className="mt-5 flex items-baseline gap-2">
                      <span
                        className={
                          popular
                            ? "font-display text-4xl font-bold text-ocean sm:text-5xl"
                            : "font-display text-4xl font-bold text-sunset sm:text-5xl"
                        }
                      >
                        {formatLKR(pkg.pricePerPerson)}
                      </span>
                      <span className={popular ? "text-xs text-ink/60" : "text-xs text-white/70"}>per person</span>
                    </p>
                    <p className={popular ? "mt-3 text-sm leading-relaxed text-ink/75" : "mt-3 text-sm leading-relaxed text-white/75"}>
                      {pkg.description}
                    </p>
                    <ul className="mt-6 flex-1 space-y-2.5 text-sm">
                      {pkg.includes.map((inc) => (
                        <li key={inc} className="flex items-start gap-2.5">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-sunset" aria-hidden="true" />
                          <span className={popular ? "text-ink/85" : "text-white/90"}>{inc}</span>
                        </li>
                      ))}
                    </ul>
                    <ButtonLink
                      href={`/booking/?service=lesson&session=${pkg.slug}`}
                      variant={popular ? "primary" : "light"}
                      className="mt-7 w-full"
                    >
                      Enquire {pkg.days}-Day Package <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </ButtonLink>
                  </article>
                </TiltCard>
              );
            })}
          </div>
        </Container>
      </section>

      <WaveDivider bgClass="bg-ocean" fillClass="text-sand" midClass="text-teal-400/30" backClass="text-teal/40" />

      {/* How a lesson flows */}
      <section className="bg-sand py-16 sm:py-24">
        <Container>
          <SectionHeading
            center
            eyebrow="What to expect"
            title="Inside a Salty Waves surf lesson"
            intro="No rush, no pressure — just clear guidance on the sand and relaxed water time in Weligama's forgiving sandy bay."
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
                {[
                  "Swimwear & towel",
                  "Zinc / reef-safe sunscreen",
                  "Drinking water (included in packages)",
                  "Basic swimming confidence",
                ].map((it) => (
                  <li key={it} className="flex items-center gap-2">
                    <Check className="h-4 w-4 shrink-0 text-sunset" aria-hidden="true" /> {it}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl bg-sand-50 p-5 text-sm text-ink/75">
              <p className="font-bold text-ocean">Already comfortable paddling out?</p>
              <p className="mt-1">
                Rent any board straight from our rack for <strong>LKR 1,000/hour</strong> or{" "}
                <strong>LKR 4,000/day</strong> ({business.hours.display}).
              </p>
              <ButtonLink href="/booking/?service=rental" variant="secondary" size="sm" className="mt-4">
                Book a board rental <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
            </div>
          </div>
        </Container>
      </section>

      <WaveDivider bgClass="bg-sand" fillClass="text-sand-50" midClass="text-teal/10" backClass="text-sand-200/70" />

      <CtaBand
        title="Ready for your Weligama wave?"
        subtitle="Send an enquiry for a single surf lesson or 3, 5 or 7-day surf package."
        primaryHref="/booking/?service=lesson"
        primaryLabel="Book a lesson or package"
        whatsappText="Hi Salty Waves! 🌊 I'd like to enquire about surf lessons / surf packages in Weligama."
      />
    </>
  );
}
