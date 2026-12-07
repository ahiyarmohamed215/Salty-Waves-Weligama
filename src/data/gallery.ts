/**
 * GALLERY ITEMS — ⚠️ Replace AI-generated preview images and "coming soon" slots
 * with 20–40 genuine client photographs (boards, rack, Weligama Bay, beach setup,
 * happy surfers with usage permission) pre-optimised via `npm run images`.
 */
export interface GalleryItem {
  id: string;
  src?: string;
  alt: string;
  caption: string;
  category: "Bay & waves" | "Boards & rack" | "Beach sessions";
  width: number;
  height: number;
  placeholder: boolean;
}

export const galleryItems: GalleryItem[] = [
  {
    id: "g-hero",
    src: "/images/home/hero-weligama.webp",
    alt: "Surfer riding a clean golden-hour wave in Weligama Bay with palm trees along the shore",
    caption: "Golden-hour swell rolling across Weligama Bay (illustrative preview).",
    category: "Bay & waves",
    width: 1600,
    height: 900,
    placeholder: true,
  },
  {
    id: "g-rack",
    src: "/images/home/rental-rack.webp",
    alt: "Colourful soft-top and epoxy rental surfboards standing on a wooden beach rack under a thatched hut",
    caption: "Rental board rack ready steps from the sand (illustrative preview).",
    category: "Boards & rack",
    width: 1200,
    height: 900,
    placeholder: true,
  },
  {
    id: "g-lesson",
    src: "/images/home/lesson-beach.webp",
    alt: "Instructor demonstrating surfboard pop-up technique to three tourists lying on soft-top boards on the sand",
    caption: "Beach pop-up practice session before paddling out (illustrative preview).",
    category: "Beach sessions",
    width: 1200,
    height: 900,
    placeholder: true,
  },
  {
    id: "g-slot-1",
    alt: "Placeholder slot for real softboard lineup photograph",
    caption: "Softboards & beginner fleet — real client photo coming soon.",
    category: "Boards & rack",
    width: 900,
    height: 1100,
    placeholder: true,
  },
  {
    id: "g-slot-2",
    alt: "Placeholder slot for real tourists carrying rental surfboards photograph",
    caption: "Morning walk to the break — real client photo coming soon.",
    category: "Bay & waves",
    width: 1200,
    height: 900,
    placeholder: true,
  },
  {
    id: "g-slot-3",
    alt: "Placeholder slot for epoxy longboards and mid-lengths close-up photograph",
    caption: "Longboards & mid-length rails — real client photo coming soon.",
    category: "Boards & rack",
    width: 1200,
    height: 900,
    placeholder: true,
  },
  {
    id: "g-slot-4",
    alt: "Placeholder slot for beginner standing on a whitewater wave in Weligama Bay",
    caption: "First whitewater rides — real client photo coming soon.",
    category: "Beach sessions",
    width: 1200,
    height: 900,
    placeholder: true,
  },
  {
    id: "g-slot-5",
    alt: "Placeholder slot for leash, fins and wax station photograph",
    caption: "Board care, leashes & wax prep — real client photo coming soon.",
    category: "Boards & rack",
    width: 900,
    height: 1100,
    placeholder: true,
  },
];
