export interface BlogSection {
  heading: string;
  paragraphs: string[];
  list?: string[];
}

export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  date: string; // ISO YYYY-MM-DD
  readMinutes: number;
  image: string;
  imageAlt: string;
  sections: BlogSection[];
}

export const blogPosts: BlogPost[] = [
  {
    slug: "how-to-rent-a-surfboard-in-weligama",
    title: "How to rent a surfboard in Weligama (quick visitor guide)",
    excerpt:
      "Flying without a board bag? Here is what to check before hiring a surfboard on Weligama Beach — from hourly vs full-day value to leashes, fins and return times.",
    category: "Rental tips",
    date: "2026-12-03",
    readMinutes: 4,
    image: "/images/home/rental-rack.webp",
    imageAlt: "Colourful rental surfboards lined up on a wooden rack under a palm-thatched beach hut",
    sections: [
      {
        heading: "Why renting beats flying with a board bag",
        paragraphs:
          [
            "Airline surfboard fees, dinged rails in transit and lugging a heavy board bag onto trains or tuk-tuks add up quickly. In Weligama you can walk onto the sand, collect a well-kept board suited to that day's swell and drop it back after your surf.",
            "Renting also lets you progress naturally during your holiday: start on a high-volume soft-top for your first couple of mornings, then try a mid-length or classic longboard once your paddling and pop-up feel confident.",
          ],
      },
      {
        heading: "Hourly or full-day hire?",
        paragraphs:
          [
            "Choose hourly hire (LKR 1,000/hour) if you only plan one quick morning or sunset surf, or if you want to test a different shape before committing. Full-day hire (LKR 5,000/day) works best when you plan both a dawn patrol and a late-afternoon surf — and if you want structured coaching over several days, check our multi-day surf packages.",
          ],
        list: [
          "Hourly (LKR 1,000/hr): ideal for a quick 1–3 hour surf or trying a new board type.",
          "Full Day (LKR 5,000/day): ideal for sunrise + sunset surfs without rushing back between tides.",
          "Multi-day surf packages: daily coached surf lessons, daily 1h free sun bed, plus a fresh cool king coconut or water.",
        ],
      },
      {
        heading: "A quick 30-second check before you paddle out",
        paragraphs:
          [
            "Before carrying any rental board toward the water, do a friendly joint check with the shop crew so both sides know its starting condition.",
          ],
        list: [
          "Inspect nose, tail and rails for any existing cracks or pressure dings.",
          "Check the leash Velcro strap, swivel and leash string so your board stays attached.",
          "Give the fins a gentle wiggle to make sure plugs and screws are snug.",
          "Confirm your expected return time in Sri Lanka time (Asia/Colombo) and any deposit policy.",
        ],
      },
      {
        heading: "How booking works at Salty Waves",
        paragraphs:
          [
            "Sending an online enquiry takes under a minute: choose Surfboard Rental (number of boards and hours or days) or a surf lesson / package, set your preferred date and time, see your LKR total, and send via WhatsApp or email. Our crew matches you with the right board on the beach, and you settle in person when collecting — no online card payment is required.",
          ],
      },
    ],
  },
  {
    slug: "softboard-vs-longboard-vs-shortboard",
    title: "Softboard vs longboard vs shortboard: which should you rent?",
    excerpt:
      "Confused by foamies, epoxy mid-lengths, logs and fish? Compare the five main board categories side by side so you catch more waves in Weligama.",
    category: "Gear guide",
    date: "2026-12-03",
    readMinutes: 5,
    image: "/images/gallery/board-rack-trees.webp",
    imageAlt: "Multi-board surfboard rack under shaded trees with a cream single-fin longboard on Weligama sand",
    sections: [
      {
        heading: "1. Softboard (Foamie) — best for beginners",
        paragraphs:
          [
            "Soft-top surfboards have a thick foam core wrapped in a forgiving EVA deck and a smooth slick bottom. Their extra width and volume keep the board steady when you paddle and pop up, while the cushioned rails soften bumps in busy beginner whitewater.",
            "If you are surfing for the very first time — or returning after a long break — an 8'0\" or 9'0\" softboard will double your wave count compared with a narrow hardboard.",
          ],
      },
      {
        heading: "2. Mid-length — the smooth progression step",
        paragraphs:
          [
            "Sitting around 7'0\" to 7'6\", an epoxy mid-length bridges the gap between foamies and shorter boards. You still get easy paddling power for Weligama's gentler peelers, plus crisper rails that hold cleanly along the face of unbroken green waves.",
          ],
      },
      {
        heading: "3. Longboard (Classic Log) — glide & style",
        paragraphs:
          [
            "At 9'0\" and longer, a classic longboard catches waves almost before they break. It rewards smooth footwork, relaxed trimming and long rides all the way across the bay on small, glassy mornings.",
          ],
      },
      {
        heading: "4. Twin Fish — fast & playful in small surf",
        paragraphs:
          [
            "Shorter, flatter and wider through the nose with a swallow tail, a twin fish creates natural speed even on softer waist-high waves. It is a favourite for confident intermediate surfers who find a traditional shortboard too sluggish on mellow days.",
          ],
      },
      {
        heading: "5. Shortboard — responsive performance",
        paragraphs:
          [
            "Designed for experienced surfers chasing tight turns on steeper faces. Inside the gentlest parts of Weligama Bay a performance thruster can feel under-powered unless the swell fills in, though it shines at punchier reef breaks along the south coast.",
          ],
      },
    ],
  },
  {
    slug: "what-size-surfboard-should-a-beginner-rent",
    title: "What size surfboard should a beginner rent?",
    excerpt:
      "Volume beats ego every time. Learn why length, width and litres matter more than looks — and how to pick the ideal starter size for your body.",
    category: "Beginners",
    date: "2026-12-03",
    readMinutes: 4,
    image: "/images/home/lesson-beach.webp",
    imageAlt: "Tourists practising surfboard pop-ups on soft-top boards on the sand in Weligama",
    sections: [
      {
        heading: "The golden rule: more float = more waves",
        paragraphs:
          [
            "The most common mistake holiday surfers make is renting a board that is too short and too thin. A smaller board looks nimble on the rack, but in the water it sinks lower, forces you to paddle harder and tips side to side the moment you push up.",
            "Every extra foot of foam buys stability and earlier wave entry — which means more real standing seconds in the water and faster improvement.",
          ],
      },
      {
        heading: "Length, width and volume (litres)",
        paragraphs:
          [
            "Three measurements describe how a board floats: length (feet and inches), width across the middle, and total volume in litres. For beginners, volume in the 65–90 litre range paired with a generous rounded nose makes whitewater and soft green waves effortless to catch.",
          ],
        list: [
          "Under ~65 kg (first-timer): start on an 8'0\" softboard (~70 L).",
          "65–85 kg (first-timer): an 8'0\" or 9'0\" softboard (70–85 L).",
          "85 kg+ or taller than 6'0\": go straight for a 9'0\" softboard (~85 L).",
          "Already standing consistently & turning on green waves: step to a 7'2\" mid-length (~52 L) or 9'2\" epoxy longboard.",
        ],
      },
      {
        heading: "Adjusting for wave size and wind",
        paragraphs:
          [
            "Weligama Bay waves are generally soft and slow-rolling rather than steep and heavy. That favours extra volume even for fit swimmers. If the tide is high and waves feel fat, sizing up gives you the glide to catch them before they roll underneath you.",
          ],
      },
      {
        heading: "Still unsure? Ask before you commit",
        paragraphs:
          [
            "You don't need to pick a board size online — just book the number of boards and hours or days you need, and share your height or experience level in the notes if you like. Our crew on the beach will match you with the right board for the day's swell.",
          ],
      },
    ],
  },
  {
    slug: "best-time-to-surf-in-weligama",
    title: "Best time to surf in Weligama: seasons, wind & daily tides",
    excerpt:
      "Planning a Sri Lanka surf trip? Understand the November–April dry season, the southwest monsoon months and the best hours of the day to paddle out.",
    category: "Travel tips",
    date: "2026-12-03",
    readMinutes: 4,
    image: "/images/gallery/beach-sunrise-cabanas.webp",
    imageAlt: "Turquoise beach cabanas and teal surfboards overlooking pastel sunrise waves in Weligama Bay",
    sections: [
      {
        heading: "Peak season: November to April",
        paragraphs:
          [
            "Sri Lanka has two monsoon patterns, which means one coast is almost always shining. For the south coast — including Weligama, Mirissa, Midigama and Ahangama — the main dry season runs from November through April.",
            "Expect warm sunshine, comfortable water (no wetsuit needed — just swimwear or a rash vest for sun protection) and cleaner mornings with gentler winds.",
          ],
      },
      {
        heading: "Shoulder & monsoon months: May to October",
        paragraphs:
          [
            "From May onward the southwest monsoon brings windier afternoons, larger open-ocean swells and passing rain showers. While many experienced surfers head east to Arugam Bay, Weligama's curved headland still shelters corners of the bay so beginners can often find surfable whitewater on calmer mornings — with noticeably quieter beaches.",
          ],
      },
      {
        heading: "Best time of day: beat the sun and the breeze",
        paragraphs:
          [
            "Almost every month rewards early risers and sunset sliders:",
          ],
        list: [
          "Early morning (07:00 – 09:30): usually the glassiest surface, cooler air and softer UV.",
          "Midday (11:00 – 14:30): strongest tropical sun and often breezy — ideal for lunch, shade and hydration.",
          "Late afternoon (15:30 – 17:45): cooler temperatures and warm golden light across the bay.",
        ],
      },
      {
        heading: "Book early in December – February",
        paragraphs:
          [
            "Peak holiday weeks see the highest demand for beginner softboards and mid-lengths. Sending a quick WhatsApp or email enquiry the day before helps ensure the size you want is waiting when you walk down to the beach.",
          ],
      },
    ],
  },
];

export function getBlogPost(slug: string): BlogPost | undefined {
  return blogPosts.find((p) => p.slug === slug);
}
