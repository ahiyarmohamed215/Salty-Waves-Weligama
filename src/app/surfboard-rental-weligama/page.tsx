import { Suspense } from "react";
import Link from "next/link";
import { Check, ArrowRight, Sparkles } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { Container } from "@/components/ui/Primitives";
import { CtaBand } from "@/components/ui/CtaBand";
import { CatalogueClient } from "@/components/boards/CatalogueClient";
import { pageMetadata } from "@/lib/seo";
import { boards } from "@/data/boards";

export const metadata = pageMetadata({
  title: "Surfboard Rental Catalogue Weligama",
  description:
    "Browse softboards, mid-lengths, longboards, fish and shortboards available to hire on Weligama Beach, Sri Lanka. Filter by type, skill level and length.",
  path: "/surfboard-rental-weligama/",
});

export default function BoardsCataloguePage() {
  return (
    <>
      <PageHero
        eyebrow="The fleet"
        title="Surfboard rentals in Weligama"
        intro="Filter by board type, skill level or length. Every board opens a closer photo or interactive 3D preview and links directly into our quick enquiry form."
        crumbs={[{ name: "Boards", path: "/surfboard-rental-weligama/" }]}
        aside={
          <div className="rounded-3xl border border-white/15 bg-white/10 p-6 backdrop-blur-md">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal-200">Every rental</p>
            <ul className="mt-4 space-y-2.5 text-sm text-white/90">
              <li className="flex items-center gap-2.5">
                <Check className="h-4 w-4 shrink-0 text-sunset" aria-hidden="true" />
                Leash included with every board
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="h-4 w-4 shrink-0 text-sunset" aria-hidden="true" />
                Wax included on hardboards
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="h-4 w-4 shrink-0 text-sunset" aria-hidden="true" />
                Pay in person at collection
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="h-4 w-4 shrink-0 text-sunset" aria-hidden="true" />
                Availability confirmed manually
              </li>
            </ul>
          </div>
        }
      />

      <section className="py-16 sm:py-24">
        <Container>
          <Suspense
            fallback={
              <div className="rounded-3xl bg-white p-10 text-center text-ink/60 shadow-soft">
                Loading {boards.length} boards…
              </div>
            }
          >
            <CatalogueClient />
          </Suspense>

          {/* Helpful cross-links */}
          <div className="mt-16 grid gap-6 md:grid-cols-2">
            <div className="reveal card-hover rounded-3xl bg-sand p-7 ring-1 ring-ocean/8 hover:shadow-lift">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal">First time surfing?</p>
              <h2 className="mt-2 text-2xl font-bold text-ocean">Book a beach surf session</h2>
              <p className="mt-2 text-ink/75">
                Start with safety and pop-up technique on the sand before heading into Weligama&apos;s gentle
                whitewater. Softboard and leash included.
              </p>
              <Link href="/surf-lessons/" className="mt-5 inline-flex items-center gap-2 font-bold text-sunset hover:underline">
                Explore beach surf sessions <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="reveal card-hover rounded-3xl bg-white p-7 shadow-soft ring-1 ring-ocean/8 hover:shadow-lift">
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-teal">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> Compare rates
              </p>
              <h2 className="mt-2 text-2xl font-bold text-ocean">Hourly, daily &amp; weekly packages</h2>
              <p className="mt-2 text-ink/75">
                See the full rate table side by side, read our rental conditions, and check how weekly hire saves on
                longer holidays.
              </p>
              <Link href="/pricing/" className="mt-5 inline-flex items-center gap-2 font-bold text-teal hover:underline">
                View full pricing <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </Container>
      </section>

      <CtaBand
        title="Ready to pick up your board?"
        subtitle="Send an enquiry with your preferred dates and time. No online payment required."
      />
    </>
  );
}
