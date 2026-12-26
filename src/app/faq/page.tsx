import Link from "next/link";
import { MessageCircleQuestion } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { Container } from "@/components/ui/Primitives";
import { FaqList, faqJsonLd } from "@/components/ui/FaqList";
import { JsonLd } from "@/components/seo/JsonLd";
import { CtaBand } from "@/components/content/CtaBand";
import { WhatsAppLink } from "@/components/content/WhatsAppLink";
import { faqs, type Faq } from "@/data/faqs";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Surfboard Rental FAQ — Weligama",
  description:
    "Answers to common questions about renting a surfboard in Weligama: booking, payment, deposits, collection and return, included equipment, damage and beginner surf sessions.",
  path: "/faq/",
});

const order: Faq["category"][] = [
  "Rental",
  "Payment",
  "Collection & return",
  "Equipment",
  "Damage",
  "Surf lessons",
];

const slug = (s: string) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export default function FaqPage() {
  const groups = order
    .map((category) => ({ category, items: faqs.filter((f) => f.category === category) }))
    .filter((g) => g.items.length > 0);

  return (
    <>
      <JsonLd data={faqJsonLd(faqs)} />
      <PageHero
        eyebrow="Good to know"
        title="Frequently asked questions"
        intro="Everything you need to know before you rent a board in Weligama — from booking and payment to collection, return and what's included."
        crumbs={[{ name: "FAQ", path: "/faq/" }]}
      />

      <section className="py-16 sm:py-20">
        <Container className="grid gap-12 lg:grid-cols-[16rem_1fr] lg:gap-16">
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <nav aria-label="FAQ categories" className="rounded-3xl bg-white p-6 shadow-soft">
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-teal">Jump to</p>
              <ul className="flex flex-wrap gap-1.5 lg:flex-col lg:gap-1">
                {groups.map((g) => (
                  <li key={g.category}>
                    <a
                      href={`#${slug(g.category)}`}
                      className="btn-wave btn-wave-ghost inline-flex rounded-full bg-sand-50 px-3 py-1.5 text-xs font-semibold text-ocean sm:text-sm lg:flex lg:bg-transparent lg:py-2"
                    >
                      {g.category}
                      <span className="ml-1.5 text-ink/45">({g.items.length})</span>
                    </a>
                  </li>
                ))}
              </ul>
              <div className="mt-6">
                <Link href="/rental-terms/" className="text-xs font-bold text-teal hover:underline">
                  Read rental &amp; lesson terms →
                </Link>
              </div>
            </nav>
          </aside>

          <div className="space-y-14">
            {groups.map((g) => (
              <section key={g.category} id={slug(g.category)} aria-labelledby={`h-${slug(g.category)}`} className="reveal scroll-mt-28">
                <h2 id={`h-${slug(g.category)}`} className="mb-6 text-3xl font-bold text-ocean sm:text-4xl">
                  {g.category}
                </h2>
                <FaqList faqs={g.items} />
              </section>
            ))}

            <div className="reveal flex flex-col items-start gap-5 rounded-3xl border border-dashed border-teal/40 bg-teal/5 p-7 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-4">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-teal text-white shadow-soft">
                  <MessageCircleQuestion className="h-6 w-6" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-xl font-bold text-ocean">Still have a question?</h2>
                  <p className="mt-1 text-ink/70">
                    Message us on WhatsApp or see the{" "}
                    <Link href="/rental-terms/" className="font-semibold text-teal underline underline-offset-4 hover:text-ocean">
                      rental terms
                    </Link>
                    .
                  </p>
                </div>
              </div>
              <WhatsAppLink location="faq_inline" variant="secondary">
                Ask us
              </WhatsAppLink>
            </div>
          </div>
        </Container>
      </section>

      <CtaBand location="faq_cta" />
    </>
  );
}
