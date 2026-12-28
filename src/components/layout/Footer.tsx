import Link from "next/link";
import { MapPin, Phone, Mail, Clock } from "lucide-react";
import { Logo } from "./Logo";
import { footerNav } from "./nav";
import { business } from "@/data/business";
import { whatsappLink, defaultWhatsappMessage } from "@/lib/whatsapp";
import { Container } from "@/components/ui/Primitives";
import { SocialIcon } from "@/components/ui/SocialIcon";
import { WaveDivider } from "@/components/ui/WaveDivider";
import { PalmDecor } from "@/components/ui/PalmDecor";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative overflow-hidden bg-ocean-950 text-white">
      {/* Animated rolling top sea waves transitioning from sand-50 */}
      <WaveDivider
        flip
        overlay="top"
        fillClass="text-sand-50"
        midClass="text-teal/35"
        backClass="text-teal-400/20"
      />
      <PalmDecor side="left" className="pointer-events-none absolute -left-16 bottom-12 hidden h-80 w-72 text-white/[0.03] lg:block" />
      <PalmDecor side="right" className="pointer-events-none absolute -right-12 top-24 hidden h-72 w-64 text-white/[0.03] lg:block" />

      <Container className="relative pb-36 pt-24 sm:pt-28 lg:pb-12">
        <div className="grid gap-12 lg:grid-cols-[1.25fr_2fr]">
          <div className="reveal">
            <Logo light size="lg" />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/70 sm:text-base">{business.description}</p>
            <div className="mt-6 flex gap-3">
              {(["instagram", "facebook", "tiktok", "tripadvisor"] as const).map((k) => (
                <a
                  key={k}
                  href={business.social[k]}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Salty Waves on ${k === "tiktok" ? "TikTok" : k[0].toUpperCase() + k.slice(1)}`}
                  className="btn-wave btn-wave-primary inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-sunset"
                >
                  <SocialIcon name={k} className="h-5 w-5" />
                </a>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:gap-10 md:grid-cols-4">
            {Object.entries(footerNav).map(([heading, links]) => (
              <nav key={heading} aria-label={heading} className="reveal">
                <h2 className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-teal-200">{heading}</h2>
                <ul className="space-y-2.5 text-sm sm:text-base">
                  {links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="text-white/70 transition-colors hover:text-white">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
            <div className="reveal col-span-2 md:col-span-1">
              <h2 className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-teal-200">Visit</h2>
              <ul className="space-y-3 text-sm text-white/70">
                <li className="flex gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sunset" aria-hidden="true" />
                  <a href={business.mapsUrl} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                    {business.address.street}, {business.address.locality}
                  </a>
                </li>
                <li className="flex gap-2.5">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-sunset" aria-hidden="true" />
                  {business.hours.display}
                </li>
                <li className="flex gap-2.5">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-sunset" aria-hidden="true" />
                  <a href={whatsappLink(defaultWhatsappMessage)} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                    {business.phoneDisplay}
                  </a>
                </li>
                <li className="flex gap-2.5">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-sunset" aria-hidden="true" />
                  <a href={`mailto:${business.email}`} className="break-all hover:text-white">
                    {business.email}
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <p
          aria-hidden="true"
          className="reveal reveal-scale pointer-events-none mt-12 select-none whitespace-nowrap text-center font-display text-[11.5vw] font-bold leading-none tracking-tighter text-white/[0.045] sm:mt-16 sm:text-[12vw] lg:text-[11.5rem]"
        >
          SALTY WAVES
        </p>

        <div className="mt-6 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-white/55 sm:flex-row sm:items-center sm:justify-between sm:text-sm">
          <p>
            © {year} {business.name}. Locally owned &amp; operated by{" "}
            <Link href="/about/#team" className="text-white/80 hover:text-white">
              Achi &amp; Tharushi
            </Link>
            .
          </p>
          <p>
            <Link href="/about/#team" className="hover:text-white">Ownership &amp; team</Link>
            <span aria-hidden="true"> · </span>
            <Link href="/privacy-policy/" className="hover:text-white">Privacy</Link>
            <span aria-hidden="true"> · </span>
            <Link href="/rental-terms/" className="hover:text-white">Rental terms</Link>
          </p>
        </div>
      </Container>
    </footer>
  );
}
