export interface Review {
  name: string;
  origin: string;
  text: string;
  rating: 1 | 2 | 3 | 4 | 5;
  source: "Google" | "Tripadvisor" | "Direct";
  /** Only approved, genuine testimonials should have approved: true */
  approved: boolean;
}

/**
 * ⚠️ SAMPLE TESTIMONIALS — NOT REAL. Replace with genuine, owner-approved reviews
 * (with permission) and set approved: true. Unapproved items are labelled "Sample".
 * Do NOT add aggregate rating schema from these.
 */
export const reviews: Review[] = [
  {
    name: "Sample — Anna",
    origin: "Germany",
    text: "Super easy to rent a board — sent a WhatsApp message, picked it up 10 minutes later. Boards were clean and in great condition.",
    rating: 5,
    source: "Direct",
    approved: false,
  },
  {
    name: "Sample — James",
    origin: "United Kingdom",
    text: "Took a multi-day daily rental on a mid-length and it was perfect for Weligama's waves. Friendly crew and fair prices.",
    rating: 5,
    source: "Direct",
    approved: false,
  },
  {
    name: "Sample — Priya",
    origin: "India",
    text: "My first ever surf session! The coach was patient and I stood up on my third wave. Can't wait to come back.",
    rating: 5,
    source: "Direct",
    approved: false,
  },
];
