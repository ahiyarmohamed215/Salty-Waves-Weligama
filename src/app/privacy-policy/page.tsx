import { PageHero } from "@/components/layout/PageHero";
import { Container, PlaceholderBadge } from "@/components/ui/Primitives";
import { CtaBand } from "@/components/ui/CtaBand";
import { business } from "@/data/business";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Privacy Policy",
  description:
    "How Salty Waves Weligama handles surfboard rental enquiry information sent via EmailJS or WhatsApp, and our privacy-first analytics approach.",
  path: "/privacy-policy/",
});

const sections = [
  {
    title: "1. Who we are",
    body: [
      `This website is operated by ${business.name}, located at ${business.address.street}, ${business.address.locality}, ${business.address.countryName}.`,
      `For privacy questions or requests to delete your enquiry information, contact us at ${business.email} or ${business.phoneDisplay}.`,
    ],
  },
  {
    title: "2. Information we receive from enquiries",
    body: [
      "This site does not offer user accounts, logins or online payment processing. When you complete our 4-step enquiry form, we only collect the details you choose to provide: your name, email address and/or international WhatsApp number, rental details or surf lesson/package selection, requested dates/times and optional notes.",
      "We do not collect credit card numbers, bank details or sensitive personal information on this website.",
    ],
  },
  {
    title: "3. How enquiries are delivered",
    body: [
      "Email enquiries are transmitted directly from your browser via EmailJS to our fixed business inbox. WhatsApp enquiries open a prefilled wa.me link inside WhatsApp — nothing is transmitted to WhatsApp until you press Send inside that app.",
      "We use the information strictly to check board availability, reply with confirmation and final pricing, and coordinate collection and return.",
    ],
  },
  {
    title: "4. Analytics & third-party embeds",
    body: [
      "If Google Analytics (GA4) is enabled by the owner, only non-personal conversion events (such as button clicks and enquiry step progress) are measured with IP anonymisation enabled and advertising signals disabled. Your name, email address, phone number and message text are never sent to analytics or embedded into public URLs.",
      "Our contact and home pages include an embedded Google Maps preview. Loading third-party maps or opening external links (WhatsApp, Google Maps, Tripadvisor, Instagram, Facebook) is governed by those providers' own privacy policies.",
    ],
  },
  {
    title: "5. Storage, retention & your rights",
    body: [
      "This static website has no backend database. Enquiry emails and WhatsApp messages are retained only as long as reasonably necessary to manage your rental, answer follow-up questions or meet legal/accounting requirements.",
      "You may request access to, correction of, or deletion of your enquiry details at any time by contacting us directly.",
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <>
      <PageHero
        eyebrow="Legal"
        title="Privacy Policy"
        intro="How we handle the contact details you share when enquiring about a surfboard rental or surf lesson."
        crumbs={[{ name: "Privacy Policy", path: "/privacy-policy/" }]}
      >
        <PlaceholderBadge
          label="Draft — must be reviewed & approved by owner before publishing"
          className="border-sunset/70 bg-sunset/20 text-white"
        />
      </PageHero>

      <section className="py-16 sm:py-24">
        <Container className="max-w-4xl">
          <div className="rounded-[2rem] bg-white p-7 shadow-soft ring-1 ring-ocean/8 sm:p-12">
            <p className="text-xs font-bold uppercase tracking-wider text-ink/55">
              Last updated: [Owner to insert approval date]
            </p>
            <div className="mt-8 space-y-8">
              {sections.map((s) => (
                <section key={s.title}>
                  <h2 className="text-2xl font-bold text-ocean">{s.title}</h2>
                  <div className="mt-3 space-y-3 leading-relaxed text-ink/80">
                    {s.body.map((p) => (
                      <p key={p}>{p}</p>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          </div>
        </Container>
      </section>

      <CtaBand />
    </>
  );
}
