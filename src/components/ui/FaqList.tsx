import { ChevronDown } from "lucide-react";
import type { Faq } from "@/data/faqs";
import { cn } from "@/lib/utils";

/** Build FAQPage JSON-LD from the same data rendered on the page. */
export function faqJsonLd(faqs: Pick<Faq, "q" | "a">[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

/**
 * Accessible FAQ accordion built on native <details>/<summary>
 * (keyboard + screen-reader support for free, works without JavaScript).
 * Server component — reusable on any page.
 */
export function FaqList({
  faqs,
  className,
  name,
}: {
  faqs: Pick<Faq, "q" | "a">[];
  className?: string;
  /** Optional exclusive-accordion group name (only one item open at a time). */
  name?: string;
}) {
  return (
    <div className={cn("space-y-3", className)}>
      {faqs.map((f) => (
        <details
          key={f.q}
          name={name}
          className="group rounded-3xl border border-ocean/10 bg-white shadow-soft transition-shadow duration-300 open:shadow-lift"
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 rounded-3xl px-6 py-5 text-left font-display text-lg font-semibold text-ocean transition-colors hover:text-teal sm:px-7 [&::-webkit-details-marker]:hidden">
            <span>{f.q}</span>
            <span
              aria-hidden="true"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-sand text-ocean transition-[rotate,background-color,color] duration-300 group-open:rotate-180 group-open:bg-sunset group-open:text-white motion-reduce:transition-none"
            >
              <ChevronDown className="h-5 w-5" />
            </span>
          </summary>
          <div className="px-6 pb-6 sm:px-7">
            <p className="max-w-3xl leading-relaxed text-ink/75">{f.a}</p>
          </div>
        </details>
      ))}
    </div>
  );
}
