import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Container, Eyebrow } from "@/components/ui/Primitives";
import { WhatsAppLink } from "@/components/content/WhatsAppLink";
import { PalmDecor } from "@/components/ui/PalmDecor";

/** Closing call-to-action band used at the bottom of content pages. */
export function CtaBand({
  eyebrow = "Ready when the tide is",
  title = "Grab a board and paddle out.",
  text = "Send a quick enquiry and we'll confirm availability and the final price on WhatsApp or email. No online payment — you pay when you collect your board.",
  location,
  whatsappMessage,
}: {
  eyebrow?: string;
  title?: string;
  text?: string;
  /** Analytics location label for the WhatsApp button. */
  location: string;
  whatsappMessage?: string;
}) {
  return (
    <section aria-labelledby={`cta-${location}`} className="py-16 sm:py-24">
      <Container>
        <div className="reveal reveal-scale grain relative isolate overflow-hidden rounded-[2rem] bg-[linear-gradient(135deg,#090B0D_0%,#13181C_50%,#213136_85%,#3A261D_120%)] px-6 py-14 text-white shadow-lift sm:rounded-[2.5rem] sm:px-12 sm:py-20">
          <div aria-hidden="true" className="ocean-caustics pointer-events-none absolute -inset-10 -z-10 opacity-75" />
          <PalmDecor side="right" className="absolute -right-8 bottom-0 -z-10 h-56 w-52 text-white/[0.06] sm:h-72 sm:w-64" />
          <svg
            aria-hidden="true"
            viewBox="0 0 2880 80"
            preserveAspectRatio="none"
            className="wave-drift pointer-events-none absolute -bottom-px left-0 -z-10 h-12 w-[200%] text-white/10"
          >
            <path
              fill="currentColor"
              d="M0 42c240 28 480-28 720 0s480 28 720 0 480-28 720 0 480 28 720 0v38H0Z"
            />
          </svg>
          <div className="mx-auto max-w-3xl text-center">
            <Eyebrow light>{eyebrow}</Eyebrow>
            <h2 id={`cta-${location}`} className="text-3xl font-bold leading-[1.04] sm:text-5xl">
              {title}
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-white/80 sm:mt-5 sm:text-lg">{text}</p>
            <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:mt-9 sm:flex-row sm:items-center">
              <ButtonLink href="/booking/" size="lg">
                Rent a Board <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </ButtonLink>
              <WhatsAppLink location={location} message={whatsappMessage} variant="outline-light" size="lg" />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
