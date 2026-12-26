/**
 * BUSINESS DETAILS — single source of truth.
 * Confirmed by owner: phone/WhatsApp (+94 74 150 7736), email, daily hours (06:30–18:30).
 * Still marked placeholder until confirmed: final domain, exact Maps pin, social links.
 */
export const business = {
  name: "Salty Waves Weligama",
  shortName: "Salty Waves",
  tagline: "Good waves. Great boards.",
  description:
    "Surfboard rentals, surf lessons and multi-day surf packages on Weligama Bay, Sri Lanka. Flat LKR board rates, coached sessions with Dila and easy WhatsApp booking.",
  // PLACEHOLDER — confirm final production domain (currently previewed at saltywaves.levosys.si)
  url: "https://www.saltywavesweligama.com",
  // Owner-confirmed — international format without "+" for wa.me links
  whatsappNumber: "94741507736",
  phoneDisplay: "+94 74 150 7736",
  phoneHref: "tel:+94741507736",
  email: "saltywavesweligama@gmail.com",
  // Owner-confirmed address (update geo/mapsEmbed if owner shares an exact GPS pin)
  address: {
    street: "Beach Road",
    locality: "Weligama",
    region: "Southern Province",
    postalCode: "81700",
    country: "LK",
    countryName: "Sri Lanka",
  },
  geo: { lat: 5.9728, lng: 80.4295 },
  mapsUrl: "https://maps.google.com/?q=Salty+Waves+Weligama,+Beach+Road,+Weligama,+Sri+Lanka",
  mapsEmbed:
    "https://www.google.com/maps?q=Beach%20Road%2C%20Weligama%2C%20Sri%20Lanka&z=15&output=embed",
  // Owner-confirmed daily hours (Asia/Colombo)
  hours: {
    open: "06:30",
    close: "18:30",
    days: "Every day",
    display: "Open daily · 6:30 AM – 6:30 PM",
  },
  timezone: "Asia/Colombo",
  currency: "LKR",
  social: {
    // PLACEHOLDER — add verified profile links once supplied
    instagram: "https://www.instagram.com/",
    facebook: "https://www.facebook.com/",
    tripadvisor: "https://www.tripadvisor.com/",
    google: "https://maps.google.com/?q=Weligama+Beach+Sri+Lanka",
  },
} as const;

/**
 * Set to false once remaining placeholder items (board rates, lessons scope,
 * reviews, legal drafts, exact Maps pin & social links) are owner-approved.
 */
export const SHOW_PLACEHOLDER_NOTICES = true;
