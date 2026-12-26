import { PageHero } from "@/components/layout/PageHero";
import { Container, PlaceholderBadge } from "@/components/ui/Primitives";
import { CtaBand } from "@/components/ui/CtaBand";
import { business } from "@/data/business";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Surfboard Rental & Lesson Terms & Agreement",
  description:
    "Rental and surf lesson terms for Salty Waves Weligama covering enquiries, flat LKR pricing, on-site signed agreement, collection, damage and ocean safety.",
  path: "/rental-terms/",
});

const clauses = [
  {
    title: "1. Enquiry is not an instant confirmed booking",
    body: "Submitting the website form or sending a WhatsApp message submits an enquiry only. Board availability, lesson times and scheduling are confirmed manually by Salty Waves.",
  },
  {
    title: "2. Pricing & payment",
    body: "Board rentals are LKR 1,000 per hour or LKR 4,000 per day per board. Surf lessons are LKR 6,000 per person for Beginner (1 hour), Group (1.5 hours) and Intermediate (1.5 hours), and LKR 7,000 for Private 1-to-1 (1.5 hours). Multi-day surf packages are LKR 19,000 (3 days), LKR 30,000 (5 days) and LKR 43,000 (7 days). No online payment is collected — payment is settled in person on the beach.",
  },
  {
    title: "3. Signed safety & rental agreement on-site",
    body: "Before receiving a rental surfboard or starting any surf lesson or package, every guest must read and sign the Salty Waves on-site Rental & Lesson Agreement letter. The full verbatim agreement text will be published here once uploaded by the owners.",
  },
  {
    title: "4. Collection, return & late fees",
    body: `Standard opening hours are ${business.hours.display} (${business.timezone}). Hourly rentals must be returned by the agreed finish time and before closing (${business.hours.close}). Please message us on WhatsApp ahead of time if you wish to extend — extended time is charged at our standard hourly or daily rate.`,
  },
  {
    title: "5. Care, damage & loss",
    body: "Please rinse boards with fresh water after surfing, keep them out of harsh direct sunlight while parked on the sand, and inspect them with our crew before departure. Normal light wear is expected; dings, broken fins, snapped leashes, snapped boards or lost equipment are assessed fairly based on repair or replacement cost as detailed in our signed agreement.",
  },
  {
    title: "6. Cancellations & weather",
    body: "If your travel plans change or ocean conditions are unsuitable, let us know as early as possible on WhatsApp or email so we can reschedule your lesson or release the board for another surfer.",
  },
  {
    title: "7. Safety & assumption of risk",
    body: "Surfing carries inherent ocean risks including currents, tides, collision and marine life. Riders must be able to swim comfortably, choose conditions within their ability and always follow local surf etiquette. Never leave rented boards unattended on the beach.",
  },
  {
    title: "8. Surf lessons & multi-day packages",
    body: "Surf lessons are coached by our instructor Dila and include board, leash and rash vest. Multi-day packages (3, 5 or 7 days) include 1 surf lesson per day, 1 hour of free sun bed use each day of the package, plus a complimentary king coconut and water once per package. Participants should disclose any relevant medical conditions before entering the water.",
  },
];

export default function RentalTermsPage() {
  return (
    <>
      <PageHero
        eyebrow="Agreement & Terms"
        title="Rental & Lesson Terms"
        intro="Clear, fair guidelines for hiring surfboards and joining surf lessons in Weligama — plus our on-site agreement signed before you paddle out."
        crumbs={[{ name: "Rental Terms", path: "/rental-terms/" }]}
      >
        <PlaceholderBadge
          label="Full signed agreement wording — to be added once uploaded"
          className="border-sunset/70 bg-sunset/20 text-white"
        />
      </PageHero>

      <section className="py-16 sm:py-24">
        <Container className="max-w-4xl">
          <div className="rounded-[2rem] bg-white p-7 shadow-soft ring-1 ring-ocean/8 sm:p-12">
            <p className="text-xs font-bold uppercase tracking-wider text-ink/55">
              Salty Waves Weligama · Jurisdiction: Sri Lanka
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
