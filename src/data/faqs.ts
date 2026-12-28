export interface Faq {
  q: string;
  a: string;
  category: "Rental" | "Payment" | "Collection & return" | "Equipment" | "Damage" | "Surf lessons";
}

/** Updated with owner-confirmed rates, lessons, packages and on-site agreement flow. */
export const faqs: Faq[] = [
  {
    category: "Rental",
    q: "How much does surfboard rental cost?",
    a: "Board rentals are a simple flat rate across our fleet: LKR 1,000 per hour or LKR 5,000 per day, per board. Every board comes with a leash, and hardboards include wax.",
  },
  {
    category: "Rental",
    q: "Do I need to book in advance?",
    a: "Walk-ins are welcome when boards are available, but sending an enquiry first is the best way to make sure your preferred board or lesson time is ready — especially during peak season (November to April).",
  },
  {
    category: "Rental",
    q: "Is my booking confirmed when I send the form?",
    a: "No. The form sends an enquiry. We check availability and reply on WhatsApp or email to confirm your board or lesson slot.",
  },
  {
    category: "Rental",
    q: "Do I need to pick a board type or size when booking?",
    a: "No — you just choose how many boards and how many hours or days you need. When you arrive on Weligama Beach, our crew matches you with the right board for your height, experience level and that day's waves.",
  },
  {
    category: "Payment",
    q: "How do I pay?",
    a: "Pay in cash on the beach when you collect your board or arrive for your lesson — we accept LKR, USD, EUR, INR, and other major international currencies in cash. No online payment or deposit required.",
  },
  {
    category: "Payment",
    q: "Do I need to sign an agreement before surfing?",
    a: "Yes — before we hand over a rental board or start a surf lesson, every guest completes and signs our Salty Waves Surf School Customer Agreement on the beach (with your name, country, passport number, guest house and contact number).",
  },
  {
    category: "Collection & return",
    q: "Where do I collect the board?",
    a: "Boards are collected from our spot on Beach Road, Weligama Bay (open daily 6:30 AM – 6:30 PM). You'll find directions on the contact page and we'll share a pin when we confirm.",
  },
  {
    category: "Collection & return",
    q: "What happens if I return the board late?",
    a: "Please let us know on WhatsApp if you'd like extra time. Hourly rentals must finish by closing time (6:30 PM), and extended rentals are charged at our standard hourly or full-day rate.",
  },
  {
    category: "Equipment",
    q: "Do you have sun beds and fresh king coconuts on the beach?",
    a: "Yes! Shaded beachfront sun beds and ice-cold fresh Sri Lankan king coconuts are available right at our spot from sunrise to sunset — no need to book in advance, just ask our crew when you arrive. Daily 1-hour free sun bed time plus a fresh cool king coconut or water are also included with every multi-day surf package.",
  },
  {
    category: "Equipment",
    q: "What is included with a rental or lesson?",
    a: "Every rental board comes with a leash (plus wax on hardboards). Surf lessons include your board, leash, rash vest and coaching. Multi-day surf packages also include 1 hour free sun bed every day of your package, plus a complimentary fresh cool king coconut or water.",
  },
  {
    category: "Damage",
    q: "What if I damage the board, fins or leash?",
    a: "Please check the board and fins with our crew before heading out. Per our signed Customer Agreement, a broken fin (Red Fin) is LKR 8,000, a broken leash is LKR 12,000, small damages like holes/dings are charged fairly, and a new board replacement can cost up to USD $600.",
  },
  {
    category: "Surf lessons",
    q: "What surf lessons and packages do you offer?",
    a: "All surf lessons are 1 hour long. We offer Beginner Lessons (LKR 7,000), Group Lessons (LKR 7,000), Intermediate Lessons (LKR 7,000) and Private 1-to-1 Lessons (LKR 8,000), plus 3-day (LKR 19,000), 5-day (LKR 30,000) and 7-day (LKR 43,000) multi-day surf packages (one 1-hour lesson per day).",
  },
  {
    category: "Surf lessons",
    q: "How early do I need to arrive for a surf lesson?",
    a: "It is compulsory to arrive at least 15 minutes before your scheduled lesson time. This gives us time to complete your beach agreement, fit your surfboard and rash vest, and get prepared before entering the water.",
  },
  {
    category: "Surf lessons",
    q: "When is the best time to surf in Weligama?",
    a: "The main season on the south coast runs from November to April with clean, offshore mornings. Weligama Bay has gentle waves most of the year, which makes it one of Sri Lanka's best places to learn.",
  },
];
