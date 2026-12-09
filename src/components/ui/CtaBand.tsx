import { ArrowRight, MessageCircle } from "lucide-react";
import { Container } from "@/components/ui/Primitives";
import { ButtonLink } from "@/components/ui/Button";
import { BoardArt } from "@/components/boards/BoardArt";
import { PalmDecor } from "@/components/ui/PalmDecor";
import { defaultWhatsappMessage, whatsappLink } from "@/lib/whatsapp";

export function CtaBand({
  title = "The waves are calling. Grab a board.",
  subtitle = "Send an enquiry in under a minute — we'll confirm availability and the final price on WhatsApp or email.",
  primaryHref = "/booking/",
  primaryLabel = "Rent a Board",
  whatsappText = defaultWhatsappMessage,
}: {
  title?: string;
  subtitle?: string;
  primaryHref?: string;
  primaryLabel?: string;
  whatsappText?: string;
}) {
  return (
    <section className="relative overflow-hidden py-16 sm:py-24">
      <Container>
        <div className="reveal grain relative isolate overflow-hidden rounded-[2rem] bg-[linear-gradient(135deg,#090B0D_0%,#13181C_50%,#213136_85%,#3A261D_120%)] px-6 py-14 text-center text-white shadow-lift sm:rounded-[2.5rem] sm:px-14 sm:py-20">
          <div aria-hidden="true" className="ocean-caustics pointer-events-none absolute -inset-10 -z-10 opacity-75" />
          <PalmDecor side="right" className="absolute -right-8 bottom-0 -z-10 h-56 w-52 text-white/[0.06] sm:h-72 sm:w-64" />
          <div aria-hidden="true" className="float-slow absolute -left-8 -top-12 -z-10 hidden h-56 w-20 -rotate-[24deg] opacity-25 sm:block">
            <BoardArt
              category="softboard"
              art={{ deck: "#EDE7DC", rail: "#ffffff", stripe: "#C96A3F" }}
              className="h-full w-full"
            />
          </div>

          <h2 className="relative mx-auto max-w-3xl text-3xl font-bold leading-[1.04] sm:text-5xl lg:text-6xl">
            {title}
          </h2>
          <p className="relative mx-auto mt-4 max-w-xl text-base text-white/85 sm:mt-5 sm:text-lg">{subtitle}</p>
          <div className="relative mt-8 flex flex-col items-stretch justify-center gap-3 sm:mt-9 sm:flex-row sm:items-center">
            <ButtonLink href={primaryHref} size="lg">
              {primaryLabel} <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </ButtonLink>
            <ButtonLink href={whatsappLink(whatsappText)} external variant="outline-light" size="lg">
              <MessageCircle className="h-5 w-5" aria-hidden="true" /> WhatsApp us
            </ButtonLink>
          </div>

          {/* Rolling whitewater foam accent at bottom edge */}
          <svg
            aria-hidden="true"
            viewBox="0 0 2880 80"
            preserveAspectRatio="none"
            className="wave-drift pointer-events-none absolute -bottom-px left-0 h-10 w-[200%] text-white/10"
          >
            <path
              fill="currentColor"
              d="M0 42c240 28 480-28 720 0s480 28 720 0 480-28 720 0 480 28 720 0v38H0Z"
            />
          </svg>
        </div>
      </Container>
    </section>
  );
}
