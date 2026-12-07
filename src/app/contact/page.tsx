import { Clock, Mail, MapPin, Navigation, Phone } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { Container, PlaceholderBadge, SectionHeading } from "@/components/ui/Primitives";
import { TiltCard } from "@/components/ui/TiltCard";
import { SocialIcon } from "@/components/ui/SocialIcon";
import { ButtonLink } from "@/components/ui/Button";
import { CtaBand } from "@/components/content/CtaBand";
import { WhatsAppLink } from "@/components/content/WhatsAppLink";
import { business } from "@/data/business";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Contact & Directions — Surfboard Rental Weligama",
  description:
    "Contact Salty Waves Weligama on WhatsApp, phone or email. Find our opening hours, beach location on Weligama Bay and directions on Google Maps.",
  path: "/contact/",
});

const contactMessage = "Hi Salty Waves! 🌊 I have a question about renting a surfboard in Weligama.";

const address = `${business.address.street}, ${business.address.locality} ${business.address.postalCode}, ${business.address.countryName}`;

const socials = [
  { name: "instagram" as const, label: "Instagram", href: business.social.instagram },
  { name: "facebook" as const, label: "Facebook", href: business.social.facebook },
  { name: "tripadvisor" as const, label: "Tripadvisor", href: business.social.tripadvisor },
];

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Say hello"
        title="Contact us"
        intro="The fastest way to reach us is WhatsApp — send a message and we'll get back to you about boards, availability and prices."
        crumbs={[{ name: "Contact", path: "/contact/" }]}
      >
        <div className="flex flex-wrap gap-3">
          <WhatsAppLink location="contact_hero" message={contactMessage} variant="primary" size="lg">
            Message us on WhatsApp
          </WhatsAppLink>
          <ButtonLink href="/booking/" variant="outline-light" size="lg">
            Send a rental enquiry
          </ButtonLink>
        </div>
      </PageHero>

      <section className="py-16 sm:py-20" aria-labelledby="contact-details">
        <Container>
          <h2 id="contact-details" className="visually-hidden">
            Contact details
          </h2>
          {/* WhatsApp feature card + other channels */}
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            <TiltCard max={6} className="reveal rounded-3xl md:col-span-2 lg:col-span-2 lg:row-span-2">
              <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-3xl bg-gradient-to-br from-teal to-ocean p-8 text-white shadow-lift">
                <div aria-hidden="true" className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-[#25D366]/30 blur-3xl" />
                <div className="tilt-pop">
                  <span className="grid h-14 w-14 place-items-center rounded-2xl bg-[#25D366] shadow-soft">
                    <SocialIcon name="whatsapp" className="h-7 w-7" />
                  </span>
                  <h3 className="mt-6 text-3xl font-bold">WhatsApp</h3>
                  <p className="mt-3 max-w-md leading-relaxed text-white/80">
                    Ask about boards, check availability or get directions. We usually reply during opening hours.
                  </p>
                  <p className="mt-4 font-display text-xl font-semibold">
                    {business.phoneDisplay}{" "}
                    <PlaceholderBadge className="ml-1 align-middle border-sunset/70 bg-sunset/20 text-white" />
                  </p>
                </div>
                <div className="tilt-pop mt-8">
                  <WhatsAppLink location="contact_card" message={contactMessage} variant="primary" size="lg">
                    Start a chat
                  </WhatsAppLink>
                </div>
              </div>
            </TiltCard>

            <ContactCard icon={<Phone className="h-6 w-6" aria-hidden="true" />} title="Phone">
              <a href={business.phoneHref} className="font-semibold text-ocean underline-offset-4 hover:text-teal hover:underline">
                {business.phoneDisplay}
              </a>
              <PlaceholderBadge className="mt-2" />
            </ContactCard>

            <ContactCard icon={<Mail className="h-6 w-6" aria-hidden="true" />} title="Email">
              <a
                href={`mailto:${business.email}`}
                className="break-all font-semibold text-ocean underline-offset-4 hover:text-teal hover:underline"
              >
                {business.email}
              </a>
              <PlaceholderBadge className="mt-2" />
            </ContactCard>

            <ContactCard icon={<MapPin className="h-6 w-6" aria-hidden="true" />} title="Find us">
              <address className="not-italic leading-relaxed text-ink/75">{address}</address>
              <PlaceholderBadge className="mt-2" label="Address & pin to be confirmed" />
            </ContactCard>

            <ContactCard icon={<Clock className="h-6 w-6" aria-hidden="true" />} title="Opening hours">
              <p className="font-semibold text-ocean">{business.hours.days}</p>
              <p className="text-ink/75">
                <time dateTime={business.hours.open}>{business.hours.open}</time> –{" "}
                <time dateTime={business.hours.close}>{business.hours.close}</time> (Sri Lanka time)
              </p>
              <PlaceholderBadge className="mt-2" />
            </ContactCard>
          </div>
        </Container>
      </section>

      <section className="pb-8" aria-labelledby="map-heading">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:items-center">
            <div className="reveal">
              <SectionHeading
                eyebrow="Location"
                title={<span id="map-heading">On the sand at Weligama Bay</span>}
                intro="We're on Weligama Beach, right where the gentle beginner waves roll in. We'll send you an exact Google Maps pin when we confirm your rental."
              />
              <div className="mt-8 flex flex-wrap gap-3">
                <ButtonLink href={business.mapsUrl} external variant="secondary">
                  <Navigation className="h-5 w-5" aria-hidden="true" /> Get directions
                  <span className="visually-hidden"> (opens Google Maps in a new tab)</span>
                </ButtonLink>
              </div>
              <div className="mt-10">
                <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-teal">Follow the swell</h3>
                <ul className="mt-4 flex flex-wrap gap-3">
                  {socials.map((s) => (
                    <li key={s.name}>
                      <a
                        href={s.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-full border border-ocean/15 bg-white px-4 py-2.5 text-sm font-semibold text-ocean shadow-soft transition-[translate,color] hover:-translate-y-0.5 hover:text-teal"
                      >
                        <SocialIcon name={s.name} className="h-5 w-5" />
                        {s.label}
                        <span className="visually-hidden"> (opens in a new tab)</span>
                      </a>
                    </li>
                  ))}
                </ul>
                <PlaceholderBadge className="mt-3" label="Social profile links to be added" />
              </div>
            </div>
            <div className="reveal relative">
              <div aria-hidden="true" className="absolute -inset-3 -z-10 rotate-2 rounded-[2.5rem] bg-teal/15" />
              <div className="overflow-hidden rounded-[2rem] border-4 border-white bg-sand shadow-lift">
                <iframe
                  src={business.mapsEmbed}
                  title={`Map showing the location of ${business.name} on Weligama Beach`}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="block aspect-[4/3] h-auto w-full border-0"
                  allowFullScreen
                />
              </div>
            </div>
          </div>
        </Container>
      </section>

      <CtaBand location="contact_cta" whatsappMessage={contactMessage} />
    </>
  );
}

function ContactCard({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="reveal flex flex-col rounded-3xl border border-ocean/5 bg-white p-7 shadow-soft transition-[translate,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-lift">
      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-sand text-teal">{icon}</span>
      <h3 className="mt-5 text-xl font-bold text-ocean">{title}</h3>
      <div className="mt-2 flex flex-col items-start">{children}</div>
    </div>
  );
}
