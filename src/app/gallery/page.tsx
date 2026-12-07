import { PageHero } from "@/components/layout/PageHero";
import { Container } from "@/components/ui/Primitives";
import { GalleryClient } from "@/components/gallery/GalleryClient";
import { CtaBand } from "@/components/ui/CtaBand";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Photo Gallery — Boards & Weligama Bay",
  description:
    "Explore Weligama Bay waves, our rental surfboard rack and beach surf sessions. Optimised photo gallery with keyboard-accessible lightbox.",
  path: "/gallery/",
});

export default function GalleryPage() {
  return (
    <>
      <PageHero
        eyebrow="Gallery"
        title="Life on Weligama Beach"
        intro="Select any photograph to open a full-size view (use arrow keys to move between images and Esc to close). Real owner photographs will replace the illustrative previews before launch."
        crumbs={[{ name: "Gallery", path: "/gallery/" }]}
      />
      <section className="py-16 sm:py-24">
        <Container>
          <GalleryClient />
        </Container>
      </section>
      <CtaBand
        title="Ready to get in the frame?"
        subtitle="Reserve a board or request a beach surf session via quick WhatsApp or email enquiry."
      />
    </>
  );
}
