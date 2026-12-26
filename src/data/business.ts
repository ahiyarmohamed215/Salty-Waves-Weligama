/**
 * BUSINESS DETAILS — single source of truth (owner-confirmed).
 */
export const business = {
  name: "Salty Waves Weligama",
  shortName: "Salty Waves",
  tagline: "Good waves. Great boards.",
  description:
    "Surfboard rentals, surf lessons, shaded beach sun beds, and fresh cool king coconuts on Weligama Bay — enjoy sunrise surf to golden sunset chill with Salty Waves.",
  url: "https://www.saltywavesweligama.com",
  // Owner-confirmed WhatsApp (international format without "+" for wa.me links)
  whatsappNumber: "94741507736",
  phoneDisplay: "+94 74 150 7736",
  phoneHref: "tel:+94741507736",
  secondaryPhoneDisplay: "+94 74 077 2834",
  secondaryPhoneHref: "tel:+94740772834",
  email: "saltywavesweligama@gmail.com",
  address: {
    street: "Beach Road",
    locality: "Weligama",
    region: "Southern Province",
    postalCode: "81700",
    country: "LK",
    countryName: "Sri Lanka",
  },
  geo: { lat: 5.9728, lng: 80.4295 },
  mapsUrl: "https://maps.app.goo.gl/U84nDUgeU7HQnKqA8?g_st=iwb",
  mapsEmbed:
    "https://www.google.com/maps?q=Salty%20Waves%20Weligama%2C%20Weligama%2C%20Sri%20Lanka&z=16&output=embed",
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
    instagram: "https://www.instagram.com/saltywavesweligama?gwpx=dHZvY3ExNDJibXd2",
    facebook: "https://www.facebook.com/share/1Nc3tpjyuu/?mibextid=wwXIfr",
    tiktok: "https://www.tiktok.com/@137saltywavesweligama?_r=1&_t=ZS-9CA653HMPxO",
    tripadvisor:
      "https://www.tripadvisor.co.uk/Attraction_Review-g612380-d34870959-Reviews-Salty_Waves_Weligama-Weligama_Matara_Southern_Province.html",
    google: "https://maps.app.goo.gl/U84nDUgeU7HQnKqA8?g_st=iwb",
  },
} as const;

/** All core content, links, agreement terms and policies are owner-confirmed. */
export const SHOW_PLACEHOLDER_NOTICES = false;
