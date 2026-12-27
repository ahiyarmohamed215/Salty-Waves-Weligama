import { Suspense } from "react";
import { ShieldCheck } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { Container } from "@/components/ui/Primitives";
import { BookingWizard } from "@/components/booking/BookingWizard";
import { pageMetadata } from "@/lib/seo";
import { business } from "@/data/business";

export const metadata = pageMetadata({
  title: "Book a Surfboard Rental, Surf Lesson or Package",
  description:
    "Quick 2-step booking for surfboard rentals (LKR 1,000/hr · LKR 4,000/day), surf lessons or multi-day surf packages in Weligama.",
  path: "/booking/",
});

export default function BookingPage() {
  return (
    <>
      <PageHero
        compactMobile
        eyebrow="Quick booking"
        title="Book a rental or surf lesson"
        intro="Pick surfboard rental (boards + hours or days), a surf lesson, or a multi-day surf package, choose your date in Sri Lanka time, and see your instant LKR estimate."
        crumbs={[{ name: "Booking", path: "/booking/" }]}
        aside={
          <div className="rounded-3xl border border-white/15 bg-white/10 p-6 backdrop-blur-md">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-teal-200">
              <ShieldCheck className="h-4 w-4 text-sunset" aria-hidden="true" /> Manual confirmation
            </p>
            <p className="mt-2.5 text-sm leading-relaxed text-white/90">
              This is an <strong>enquiry, not a confirmed reservation</strong>. We check the rack and confirm
              availability and final price manually. Pay in person — no online payment.
            </p>
            <p className="mt-3 text-xs text-white/70">{business.hours.display} (Asia/Colombo)</p>
          </div>
        }
      />

      <section data-booking-page className="pb-28 pt-5 sm:pb-32 sm:pt-12 lg:py-16">
        <Container>
          <Suspense fallback={<div className="min-h-[28rem] rounded-3xl bg-white p-6 shadow-soft ring-1 ring-ocean/8" />}>
            <BookingWizard />
          </Suspense>
        </Container>
      </section>
    </>
  );
}
