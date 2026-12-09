import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, Info, MessageCircle, Ruler, ShieldCheck } from "lucide-react";
import { boards, categoryLabels, getBoardBySlug, skillLabels } from "@/data/boards";
import { periodConfig } from "@/data/pricing";
import { business } from "@/data/business";
import { formatLKR } from "@/lib/pricing";
import { pageMetadata } from "@/lib/seo";
import { whatsappLink } from "@/lib/whatsapp";
import { PageHero } from "@/components/layout/PageHero";
import { Container, PlaceholderBadge } from "@/components/ui/Primitives";
import { ButtonLink } from "@/components/ui/Button";
import { BoardViewer3D } from "@/components/boards/BoardViewer3D";
import { BoardCard } from "@/components/boards/BoardCard";
import { JsonLd } from "@/components/seo/JsonLd";
import { CtaBand } from "@/components/ui/CtaBand";
import type { RentalPeriod } from "@/types/board";

export const dynamicParams = false;

export function generateStaticParams() {
  return boards.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const board = getBoardBySlug(slug);
  if (!board) return { title: "Board not found" };
  return pageMetadata({
    title: `${board.name} ${categoryLabels[board.category]} Rental Weligama`,
    description: `Rent the ${board.name} (${board.lengthLabel}${board.volumeL ? `, ${board.volumeL}L` : ""}) in Weligama from ${formatLKR(board.rates.hourly)}/hour. ${board.tagline}`,
    path: `/surfboard-rental-weligama/${board.slug}/`,
  });
}

const periods: RentalPeriod[] = ["hourly", "daily", "weekly"];

export default async function BoardDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const board = getBoardBySlug(slug);
  if (!board) notFound();

  const related = boards.filter((b) => b.id !== board.id).slice(0, 3);
  const waText = `Hi Salty Waves! 🌊 I'd like to enquire about renting the ${board.name} (${board.id}) in Weligama.`;

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${board.name} — Surfboard Rental`,
    sku: board.id,
    description: board.description,
    category: categoryLabels[board.category],
    brand: board.brand ? { "@type": "Brand", name: board.brand } : undefined,
    image: board.image ? `${business.url}${board.image}` : undefined,
    url: `${business.url}/surfboard-rental-weligama/${board.slug}/`,
    offers: {
      "@type": "Offer",
      priceCurrency: business.currency,
      price: board.rates.hourly,
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        price: board.rates.hourly,
        priceCurrency: business.currency,
        unitText: "hour",
      },
      businessFunction: "http://purl.org/goodrelations/v1#LeaseOut",
    },
  };

  return (
    <>
      <JsonLd data={productJsonLd} />
      <PageHero
        eyebrow={categoryLabels[board.category]}
        title={board.name}
        intro={board.tagline}
        crumbs={[
          { name: "Boards", path: "/surfboard-rental-weligama/" },
          { name: board.name, path: `/surfboard-rental-weligama/${board.slug}/` },
        ]}
      >
        <Link
          href="/surfboard-rental-weligama/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-white/80 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to all boards
        </Link>
      </PageHero>

      <section className="py-16 sm:py-24">
        <Container>
          <div className="grid items-start gap-12 lg:grid-cols-[1fr_1.15fr]">
            {/* Left: Board photo preview with optional interactive 3D toggle */}
            <div className="reveal reveal-scale lg:sticky lg:top-28">
              <BoardViewer3D board={board} />
              <p className="mt-3 text-center text-xs text-ink/55">
                {board.image
                  ? "Illustrative beach preview · Switch to 3D View to rotate the shape. Real owner photos of this board will replace it once supplied."
                  : "Interactive 3D preview · Real front/back/side board photos will replace this illustration once supplied by the owner."}
              </p>
            </div>

            {/* Right: Specs, rates & enquiry CTA */}
            <div>
              <div className="reveal flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-ocean px-3.5 py-1 text-xs font-bold text-white">
                  {categoryLabels[board.category]}
                </span>
                {board.skill.map((s) => (
                  <span key={s} className="rounded-full bg-teal/12 px-3.5 py-1 text-xs font-bold text-teal">
                    {skillLabels[s]}
                  </span>
                ))}
                {board.placeholder && <PlaceholderBadge label="Example stock & rates — owner to confirm" />}
              </div>

              <p className="mt-6 text-lg leading-relaxed text-ink/80">{board.description}</p>

              {/* Highlights */}
              <ul className="mt-6 flex flex-wrap gap-2.5">
                {board.highlights.map((h) => (
                  <li
                    key={h}
                    className="inline-flex items-center gap-1.5 rounded-full bg-sand px-3.5 py-1.5 text-sm font-semibold text-ocean"
                  >
                    <Check className="h-4 w-4 text-sunset" aria-hidden="true" />
                    {h}
                  </li>
                ))}
              </ul>

              {/* Rental rates */}
              <div className="reveal mt-8">
                <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-teal">Rental rates (per board)</h2>
                <div className="mt-3 grid grid-cols-3 gap-2 sm:gap-3">
                  {periods.map((p) => (
                    <Link
                      key={p}
                      href={`/booking/?board=${board.slug}&period=${p}`}
                      className="btn-wave btn-wave-light group rounded-2xl bg-white p-2.5 text-center shadow-soft ring-1 ring-ocean/8 hover:shadow-lift hover:ring-sunset sm:p-4"
                    >
                      <span className="block text-[0.65rem] font-bold uppercase tracking-wider text-ink/55 sm:text-xs">
                        {periodConfig[p].label}
                      </span>
                      <span className="mt-1 block font-display text-sm font-bold text-ocean min-[400px]:text-base sm:text-xl lg:text-2xl">
                        {formatLKR(board.rates[p])}
                      </span>
                      <span className="text-[0.65rem] text-ink/55 sm:text-xs">per {periodConfig[p].unit}</span>
                    </Link>
                  ))}
                </div>
                <p className="mt-3 flex items-start gap-2 text-xs text-ink/60">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal" aria-hidden="true" />
                  <span>
                    Availability: <strong>subject to confirmation</strong>. Hourly, daily and weekly rates are calculated
                    individually (duration × rate × quantity).
                  </span>
                </p>
              </div>

              {/* Actions */}
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <ButtonLink href={`/booking/?board=${board.slug}`} size="lg" className="w-full sm:w-auto">
                  Request This Board <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </ButtonLink>
                <ButtonLink href={whatsappLink(waText)} external variant="whatsapp" size="lg" className="w-full sm:w-auto">
                  <MessageCircle className="h-5 w-5" aria-hidden="true" /> Ask on WhatsApp
                </ButtonLink>
              </div>

              {/* Specs table */}
              <div className="reveal mt-10 overflow-hidden rounded-3xl bg-white shadow-soft ring-1 ring-ocean/8">
                <div className="flex items-center gap-2 border-b border-ocean/8 bg-sand-50 px-6 py-4">
                  <Ruler className="h-4 w-4 text-teal" aria-hidden="true" />
                  <h2 className="text-base font-bold text-ocean">Board specifications</h2>
                </div>
                <dl className="divide-y divide-ocean/8 text-sm">
                  {[
                    { k: "Board ID", v: board.id },
                    { k: "Category", v: categoryLabels[board.category] },
                    { k: "Brand / Fleet", v: board.brand ?? "To be confirmed" },
                    { k: "Length", v: board.lengthLabel },
                    { k: "Volume", v: board.volumeL ? `${board.volumeL} litres` : "To be confirmed" },
                    { k: "Construction", v: board.material },
                    { k: "Recommended level", v: board.skill.map((s) => skillLabels[s]).join(", ") },
                    { k: "Availability", v: "Subject to manual confirmation" },
                  ].map((row) => (
                    <div key={row.k} className="grid grid-cols-1 gap-0.5 px-5 py-3 sm:grid-cols-2 sm:gap-4 sm:px-6 sm:py-3.5">
                      <dt className="text-xs font-semibold text-ink/60 sm:text-sm">{row.k}</dt>
                      <dd className="font-bold text-ocean">{row.v}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              {/* Included equipment */}
              <div className="reveal mt-6 rounded-3xl bg-sand p-6 ring-1 ring-ocean/8">
                <h2 className="flex items-center gap-2 text-base font-bold text-ocean">
                  <ShieldCheck className="h-5 w-5 text-sunset" aria-hidden="true" /> Included with this board
                </h2>
                <ul className="mt-3 flex flex-wrap gap-3">
                  {board.inclusions.map((inc) => (
                    <li
                      key={inc}
                      className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-ocean shadow-sm"
                    >
                      <Check className="h-4 w-4 text-teal" aria-hidden="true" /> {inc}
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-xs text-ink/60">
                  Confirm exact inclusions, deposit and return times in our{" "}
                  <Link href="/rental-terms/" className="font-semibold text-teal underline underline-offset-2">
                    rental terms
                  </Link>
                  .
                </p>
              </div>
            </div>
          </div>

          {/* Related boards */}
          <div className="mt-24">
            <div className="reveal reveal-heading flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal">Keep browsing</p>
                <h2 className="mt-2 text-3xl font-bold text-ocean sm:text-4xl">Other boards in the rack</h2>
              </div>
              <Link href="/surfboard-rental-weligama/" className="inline-flex items-center gap-1.5 font-bold text-teal hover:underline">
                View full catalogue <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((b) => (
                <BoardCard key={b.id} board={b} />
              ))}
            </div>
          </div>
        </Container>
      </section>

      <CtaBand
        title="Not sure if this size fits?"
        subtitle="Select “Help me choose” in the booking form and we'll recommend the ideal board for you."
        primaryHref="/booking/?board=help-me-choose"
        primaryLabel="Help me choose"
      />
    </>
  );
}
