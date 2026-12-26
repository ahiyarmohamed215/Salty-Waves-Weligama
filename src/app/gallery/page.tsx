import { PageHero } from "@/components/layout/PageHero";
import { Container } from "@/components/ui/Primitives";
import { GalleryClient } from "@/components/gallery/GalleryClient";
import { CtaBand } from "@/components/ui/CtaBand";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Photo Gallery — Boards & Weligama Bay",
  description:
    "Explore Weligama Bay waves, our rental surfboard rack and surf lessons. Optimised photo gallery with keyboard-accessible lightbox.",
  path: "/gallery/",
});

export default function GalleryPage() {
  return (
    <>
      <PageHero
        eyebrow="Gallery"
        title="Life on Weligama Beach"
        intro="Glassy sunrise surfs, shaded beachfront sun beds, ice-cold fresh king coconuts, and golden sunsets facing Taprobane Island at Salty Waves Weligama. Tap any photo for a full-size view."
        crumbs={[{ name: "Gallery", path: "/gallery/" }]}
      />
      <section className="py-16 sm:py-24">
        <Container>
          <GalleryClient />
        </Container>
      </section>
      <CtaBand
        title="Ready to get in the frame?"
        subtitle="Book a surfboard rental or surf lesson via quick WhatsApp or email enquiry."
      />
    </>
  );
}
