import { PageHero } from "@/components/layout/PageHero";
import { Container, PlaceholderBadge } from "@/components/ui/Primitives";
import { CtaBand } from "@/components/ui/CtaBand";
import { business } from "@/data/business";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Surfboard Rental Terms & Conditions",
  description:
    "Draft rental terms for Salty Waves Weligama covering enquiries, manual confirmation, payment on collection, deposits, returns, damage and safety.",
  path: "/rental-terms/",
});

const clauses = [
  {
    title: "1. Enquiry is not a confirmed booking",
    body: "Submitting the website form or sending a WhatsApp message submits a rental enquiry only. Availability, board assignment and final price in Sri Lankan Rupees (LKR) are confirmed manually by Salty Waves.",
  },
  {
    title: "2. Pricing & payment",
    body: "Prices displayed on the website are per board in LKR and are illustrative estimates until confirmed. No online payment is collected on this site. Payment is settled in person at collection using owner-approved payment methods (to be confirmed by the owner).",
  },
  {
    title: "3. Identification & security deposit",
    body: "A valid photo ID/passport copy or refundable security deposit may be requested at collection, especially for epoxy/PU boards or multi-day hires. Exact deposit terms will be confirmed when your enquiry is accepted.",
  },
  {
    title: "4. Collection, return & late fees",
    body: `Standard opening hours are ${business.hours.display} (${business.timezone}). Hourly rentals must be returned by the agreed finish time and before closing (${business.hours.close}). Please message us on WhatsApp ahead of time if you wish to extend — unapproved late returns may incur an additional hourly or daily charge (owner to confirm rounding rules).`,
  },
  {
    title: "5. Care, damage & loss",
    body: "Please rinse boards with fresh water after surfing, keep them out of harsh direct sunlight while parked on the sand, and inspect them with our crew before departure. Normal light wear is expected; dings, broken fins, snapped leashes, snapped boards or lost equipment are assessed fairly based on repair or replacement cost (owner to confirm rate card).",
  },
  {
    title: "6. Cancellations & weather",
    body: "If your travel plans change or ocean conditions are unsuitable, let us know as early as possible on WhatsApp or email so we can reschedule or release the board for another surfer (owner to confirm any cancellation cutoff).",
  },
  {
    title: "7. Safety & assumption of risk",
    body: "Surfing carries inherent ocean risks including currents, tides, collision and marine life. Riders must be able to swim comfortably, choose conditions within their ability and always follow local surf etiquette. Never leave rented boards unattended on the beach.",
  },
  {
    title: "8. Optional beach surf sessions",
    body: "Where beginner beach learning sessions are confirmed (either directly or via referred independent local instructors — to be confirmed by the owner), participants should disclose relevant medical conditions and follow all coach safety instructions.",
  },
];

export default function RentalTermsPage() {
  return (
    <>
      <PageHero
        eyebrow="Legal"
        title="Rental Terms"
        intro="Clear, fair guidelines for hiring surfboards and requesting beach sessions in Weligama."
        crumbs={[{ name: "Rental Terms", path: "/rental-terms/" }]}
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
              Last updated: [Owner to insert approval date] · Jurisdiction: Sri Lanka
            </p>
            <div className="mt-8 space-y-7">
              {clauses.map((c) => (
                <section key={c.title}>
                  <h2 className="text-xl font-bold text-ocean sm:text-2xl">{c.title}</h2>
                  <p className="mt-2 leading-relaxed text-ink/80">{c.body}</p>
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
