/**
 * BUSINESS DETAILS — single source of truth.
 * ⚠️ PLACEHOLDER values are marked. Replace with owner-approved details before launch.
 */
export const business = {
  name: "Salty Waves Weligama",
  shortName: "Salty Waves",
  tagline: "Good waves. Great boards.",
  description:
    "Surfboard rentals and beginner-friendly beach surf sessions on Weligama Bay, Sri Lanka. Quality boards, fair prices and easy WhatsApp booking.",
  // PLACEHOLDER — replace with real domain
  url: "https://www.saltywavesweligama.com",
  // PLACEHOLDER — international format without "+" for wa.me links
  whatsappNumber: "94770000000",
  // PLACEHOLDER
  phoneDisplay: "+94 77 000 0000",
  phoneHref: "tel:+94770000000",
  // PLACEHOLDER
  email: "hello@saltywavesweligama.com",
  address: {
    // PLACEHOLDER — confirm exact address + Maps pin
    street: "Weligama Beach, Matara Road",
    locality: "Weligama",
    region: "Southern Province",
    postalCode: "81700",
    country: "LK",
    countryName: "Sri Lanka",
  },
  geo: { lat: 5.9728, lng: 80.4295 },
  mapsUrl: "https://maps.google.com/?q=Weligama+Beach+Sri+Lanka",
  mapsEmbed:
    "https://www.google.com/maps?q=Weligama%20Beach%2C%20Sri%20Lanka&z=15&output=embed",
  hours: {
    open: "07:00",
    close: "18:00",
    days: "Every day",
    display: "Open daily · 7:00 AM – 6:00 PM",
  },
  timezone: "Asia/Colombo",
  currency: "LKR",
  social: {
    // PLACEHOLDER — add real profile links once verified
    instagram: "https://www.instagram.com/",
    facebook: "https://www.facebook.com/",
    tripadvisor: "https://www.tripadvisor.com/",
    google: "https://maps.google.com/?q=Weligama+Beach+Sri+Lanka",
  },
} as const;

/**
 * Set to false once all placeholder prices, reviews and contact details
 * have been replaced with owner-approved content.
 */
export const SHOW_PLACEHOLDER_NOTICES = true;
