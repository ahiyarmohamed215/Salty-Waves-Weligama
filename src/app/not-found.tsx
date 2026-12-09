import { ArrowRight, Compass, Home, MessageCircle } from "lucide-react";
import { Container } from "@/components/ui/Primitives";
import { ButtonLink } from "@/components/ui/Button";
import { BoardArt } from "@/components/boards/BoardArt";
import { PalmDecor } from "@/components/ui/PalmDecor";
import { WaveDivider } from "@/components/ui/WaveDivider";

export default function NotFound() {
  return (
    <section className="grain relative isolate flex min-h-[82svh] items-center overflow-hidden bg-ocean pb-20 pt-36 text-white">
      <div aria-hidden="true" className="ocean-caustics pointer-events-none absolute -inset-12 opacity-65" />
      <PalmDecor side="right" className="pointer-events-none absolute -right-8 top-12 h-64 w-56 text-white/[0.06] sm:h-80 sm:w-72" />
      <div aria-hidden="true" className="absolute -right-24 top-20 h-96 w-96 rounded-full bg-teal/40 blur-3xl" />
      <div aria-hidden="true" className="absolute -left-24 bottom-10 h-80 w-80 rounded-full bg-sunset/30 blur-3xl" />
      <Container className="relative text-center">
        <div className="float-slow mx-auto mb-6 h-36 w-14 rotate-[22deg]">
          <BoardArt
            category="softboard"
            art={{ deck: "#EDE7DC", rail: "#C96A3F", stripe: "#111417" }}
            className="h-full w-full drop-shadow-[0_20px_25px_rgb(0_0_0/0.35)]"
          />
        </div>
        <p className="font-mono text-sm font-bold uppercase tracking-[0.3em] text-teal-200">Error 404</p>
        <h1 className="mt-3 text-5xl font-bold sm:text-7xl">Wiped out!</h1>
        <p className="mx-auto mt-5 max-w-lg text-lg text-white/80">
          That page drifted out past the reef. Paddle back to the homepage, browse our board rack or drop us a message.
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/surfboard-rental-weligama/" size="lg">
            <Compass className="h-5 w-5" aria-hidden="true" /> Browse boards <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </ButtonLink>
          <ButtonLink href="/" variant="light" size="lg">
            <Home className="h-5 w-5" aria-hidden="true" /> Home
          </ButtonLink>
          <ButtonLink href="/contact/" variant="outline-light" size="lg">
            <MessageCircle className="h-5 w-5" aria-hidden="true" /> Contact
          </ButtonLink>
        </div>
      </Container>
      <WaveDivider overlay="bottom" fillClass="text-sand-50" midClass="text-teal-400/35" backClass="text-teal/45" />
    </section>
  );
}
