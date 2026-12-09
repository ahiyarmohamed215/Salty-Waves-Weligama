/**
 * GALLERY ITEMS — real photographs of Salty Waves Weligama (optimised WebP via `npm run images`).
 * Note: confirm guest image-usage permission before final marketing campaigns.
 * Additional archived variant: `/images/gallery/beach-rack-pink-vests.webp`.
 */
export interface GalleryItem {
  id: string;
  src: string;
  alt: string;
  caption: string;
  category: "Our spot" | "Boards & rack" | "Beach sessions" | "Happy surfers";
  width: number;
  height: number;
}

export const galleryItems: GalleryItem[] = [
  {
    id: "g-sign",
    src: "/images/gallery/shopfront-sign.webp",
    alt: "Salty Waves Weligama signboard framed by lush coastal trees along Matara Road with ocean waves behind",
    caption: "Find our Salty Waves Weligama entrance sign right off Matara Road.",
    category: "Our spot",
    width: 1024,
    height: 609,
  },
  {
    id: "g-lesson",
    src: "/images/gallery/lesson-beach-session.webp",
    alt: "Surf instructor coaching four beginner surfers standing on teal and yellow soft-top boards on Weligama sand at sunrise",
    caption: "Sunrise beach practice — balance and stance before paddling out.",
    category: "Beach sessions",
    width: 1024,
    height: 576,
  },
  {
    id: "g-rack-sunrise",
    src: "/images/gallery/beach-rack-sunrise.webp",
    alt: "Wooden surfboard rack and rash vests under beach trees overlooking turquoise cabanas and Taprobane Island at pink sunrise",
    caption: "Early morning rack ready under the trees overlooking Taprobane Island.",
    category: "Boards & rack",
    width: 768,
    height: 1024,
  },
  {
    id: "g-thumbsup",
    src: "/images/gallery/tourists-softboards-thumbsup.webp",
    alt: "Two smiling surfers giving thumbs up while holding teal 8'6\" Clara and FLOWT soft-top surfboards on the sunrise beach",
    caption: "All smiles after a pastel sunrise session on our 8'6\" softboards.",
    category: "Happy surfers",
    width: 576,
    height: 1024,
  },
  {
    id: "g-cabanas",
    src: "/images/gallery/beach-sunrise-cabanas.webp",
    alt: "Turquoise-canopy beach beds and racked teal surfboards along Weligama Bay under a pink dawn sky",
    caption: "Quiet dawn colours across Weligama Bay — open daily from 6:30 AM.",
    category: "Our spot",
    width: 768,
    height: 1024,
  },
  {
    id: "g-yellow-board",
    src: "/images/gallery/yellow-softboard-beach.webp",
    alt: "Surfer in a Sri Lanka rash vest standing with a bright yellow soft-top surfboard and ankle leash on wet sunrise sand",
    caption: "Bright yellow beginner softboard ready for the gentle morning swell.",
    category: "Boards & rack",
    width: 766,
    height: 1024,
  },
  {
    id: "g-coconuts",
    src: "/images/gallery/king-coconuts-beach.webp",
    alt: "Bunch of fresh orange king coconuts hanging under beach trees with surfboards and sunrise waves behind",
    caption: "Shaded chill-out spot with king coconuts steps from the water.",
    category: "Our spot",
    width: 1024,
    height: 768,
  },
  {
    id: "g-crew",
    src: "/images/gallery/happy-surfers-crew.webp",
    alt: "Two smiling visiting surfers posing with our welcoming crew member outside the wooden beach hut",
    caption: "Good vibes and friendly faces right beside our beach hut.",
    category: "Happy surfers",
    width: 766,
    height: 1024,
  },
  {
    id: "g-rack-trees",
    src: "/images/gallery/board-rack-trees.webp",
    alt: "Horizontal wooden and metal surfboard rack stocked with colourful boards and a cream single-fin longboard on sand",
    caption: "Softboards, mid-lengths and a classic single-fin resting in golden light.",
    category: "Boards & rack",
    width: 768,
    height: 1024,
  },
  {
    id: "g-team-boards",
    src: "/images/gallery/softboards-team-sunrise.webp",
    alt: "Two surfers and our host smiling together beside upright teal soft-top surfboards against pink sunset clouds",
    caption: "Teal Clara 8'6\" and FLOWT softboards ready for morning pick-up.",
    category: "Happy surfers",
    width: 576,
    height: 1024,
  },
  {
    id: "g-sunset-chill",
    src: "/images/gallery/post-surf-sunset-chill.webp",
    alt: "Two smiling surfers relaxing under beach trees with cold drinks overlooking Taprobane Island at sunset",
    caption: "Unwinding in the shade with a view of Taprobane Island after surfing.",
    category: "Happy surfers",
    width: 1024,
    height: 768,
  },
  {
    id: "g-rack-view",
    src: "/images/gallery/sunrise-rack-view.webp",
    alt: "Surfboard rack silhouette framed by lush sea-almond branches facing glowing sunrise waves in Weligama Bay",
    caption: "Our office view looking straight out to the rolling Weligama beach break.",
    category: "Our spot",
    width: 768,
    height: 1024,
  },
  {
    id: "g-flowt-rack",
    src: "/images/gallery/flowt-boards-rack.webp",
    alt: "Upright teal FLOWT softboards, a white surfboard and black rash vests lined up on golden Weligama sand",
    caption: "Boards and rash vests prepped on the sand in warm golden light.",
    category: "Boards & rack",
    width: 768,
    height: 1024,
  },
  {
    id: "g-shoreline",
    src: "/images/gallery/sunrise-shoreline-walk.webp",
    alt: "Beachgoer walking up wet reflective sand from gentle rolling waves in Weligama Bay at pink twilight",
    caption: "Mellow, sandy-bottom shore break at golden hour in Weligama.",
    category: "Our spot",
    width: 768,
    height: 1024,
  },
];
