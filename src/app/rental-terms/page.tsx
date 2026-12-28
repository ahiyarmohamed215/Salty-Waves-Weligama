import { AlertTriangle, CheckCircle2, ClipboardCheck, ShieldAlert } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { Container } from "@/components/ui/Primitives";
import { CtaBand } from "@/components/ui/CtaBand";
import { business } from "@/data/business";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Customer Agreement & Rental Terms — Salty Waves Weligama",
  description:
    "Official Salty Waves Surf School customer agreement and rental/lesson terms covering pre-surf checks, fin/leash/board damage charges, responsibility and ocean safety.",
  path: "/rental-terms/",
});

const damageRates = [
  { item: "Broken Fin (Red Fin)", charge: "LKR 8,000", note: "Rs. 8,000/= per broken fin" },
  { item: "Broken Leash", charge: "LKR 12,000", note: "Rs. 12,000/= per broken leash" },
  { item: "Small Board Damages", charge: "Fair repair cost", note: "Holes, cracks or dings in the board" },
  { item: "Lost / Snapped Board", charge: "Up to USD $600", note: "New board replacement value" },
];

const agreementConditions = [
  "If the customer breaks the fins, a fee of LKR 8,000 (Rs. 8,000/= — Red Fin) applies.",
  "If the customer breaks the leash, a fee of LKR 12,000 (Rs. 12,000/=) applies.",
  "The customer is also responsible for small damages such as holes or dings in the board.",
  "Salty Waves Surf School is not liable for any personal injury.",
  "A new replacement surfboard can cost up to USD $600.",
  "Please check the board and fins together with our crew before taking the board(s).",
  "Once the board(s) have been removed from the surf school, they are the customer's responsibility.",
];

const clauses = [
  {
    title: "1. Enquiry & Confirmation",
    body: "Submitting the website booking form sends an enquiry to our team. We reply within a few hours via WhatsApp or email to confirm your booking.",
  },
  {
    title: "2. Pricing & Payment",
    body: "Board rentals are LKR 1,000 per hour or LKR 5,000 per day per board. Surf lessons are LKR 7,000 per person for Beginner, Group and Intermediate lessons, and LKR 8,000 for Private 1-to-1 lessons. Multi-day surf packages are LKR 19,000 (3 days), LKR 30,000 (5 days) and LKR 43,000 (7 days). No online payment is collected — pay in cash at our beach spot (LKR, USD, EUR, INR, or other major foreign currencies accepted).",
  },
  {
    title: "3. On-Site Customer Agreement & Identification",
    body: "Before taking a rental board or starting a surf lesson, every guest completes and signs the Salty Waves Surf School Customer Agreement on the beach (recording Full Name, Country, Passport Number, Guest House, Contact Number, and rental/lesson details), countersigned by our staff.",
  },
  {
    title: "4. Opening Hours & Returns",
    body: `We are open ${business.hours.display} (${business.timezone}). You can book any time between opening and closing. Hourly rentals finish by closing time (${business.hours.close}). Please message us on WhatsApp (${business.phoneDisplay}) if you would like to extend your time.`,
  },
  {
    title: "5. Surf Lessons & Multi-Day Packages",
    body: "All surf lessons are 1 hour long and include board, leash, rash vest and in-water coaching. It is compulsory to arrive at least 15 minutes before your scheduled lesson start time for check-in, signing the agreement, board & rash vest fitting, and beach preparation. Multi-day surf packages include one 1-hour surf lesson per day, 1 hour of free sun bed use each day of the package, plus a complimentary fresh cool king coconut or water once per package. Please inform your instructor of any relevant medical conditions before entering the water.",
  },
  {
    title: "6. Cancellations & Weather",
    body: "If your travel plans change or ocean conditions are unsuitable, let us know as early as possible on WhatsApp or email so we can reschedule your lesson or release your board.",
  },
];

export default function RentalTermsPage() {
  return (
    <>
      <PageHero
        eyebrow="Customer Agreement & Terms"
        title="Rental & Lesson Agreement"
        intro="Every guest signs our official Salty Waves Surf School Customer Agreement on the beach before taking a board or starting a lesson."
        crumbs={[{ name: "Rental Terms", path: "/rental-terms/" }]}
      />

      <section className="py-16 sm:py-24">
        <Container className="max-w-4xl space-y-10">
          {/* Official Signed Agreement Summary Box */}
          <div className="rounded-[2rem] bg-ocean p-7 text-white shadow-lift sm:p-11">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-teal-200">
                <ClipboardCheck className="h-4 w-4 text-sunset" aria-hidden="true" /> Signed on the beach before surfing
              </p>
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white/85">
                WhatsApp &amp; Phone: {business.phoneDisplay}
              </span>
            </div>
            <h2 className="mt-3 text-2xl font-bold sm:text-3xl">Salty Waves Surf School — Customer Agreement</h2>
            <p className="mt-2 text-sm leading-relaxed text-white/75">
              By signing this agreement at our beach hut (along with your Name, Country, Passport Number, Guest House and
              Contact Number), the customer agrees to the following conditions:
            </p>

            {/* Damage Rate Card */}
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {damageRates.map((d) => (
                <div key={d.item} className="rounded-2xl border border-white/12 bg-white/[0.07] p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-teal-200">{d.item}</p>
                  <p className="mt-1 font-display text-2xl font-bold text-sunset">{d.charge}</p>
                  <p className="mt-0.5 text-xs text-white/70">{d.note}</p>
                </div>
              ))}
            </div>

            <ul className="mt-6 space-y-2.5 border-t border-white/12 pt-6 text-sm text-white/90">
              {agreementConditions.map((line) => (
                <li key={line} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sunset" aria-hidden="true" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6 flex items-start gap-3 rounded-2xl bg-sunset/20 p-4 text-xs leading-relaxed text-white/95 ring-1 ring-sunset/40">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-sunset" aria-hidden="true" />
              <p>
                <strong>Pre-surf reminder:</strong> Always inspect your board, fins and leash with our crew before
                heading into the water. Once a board leaves the surf school, it is the customer&apos;s responsibility.
              </p>
            </div>
          </div>

          {/* General Terms */}
          <div className="rounded-[2rem] bg-white p-7 shadow-soft ring-1 ring-ocean/8 sm:p-12">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-ink/55">
              <ShieldAlert className="h-4 w-4 text-teal" aria-hidden="true" />
              <span>Salty Waves Weligama · Jurisdiction: Sri Lanka</span>
            </div>
            <div className="mt-7 space-y-7">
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
