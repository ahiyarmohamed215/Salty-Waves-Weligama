export const mainNav = [
  { href: "/surf-lessons/", label: "Surf Lessons" },
  { href: "/pricing/", label: "Pricing" },
  { href: "/surfing-weligama/", label: "Weligama Guide" },
  { href: "/gallery/", label: "Gallery" },
  { href: "/about/", label: "About" },
  { href: "/contact/", label: "Contact" },
] as const;

export const footerNav = {
  Book: [
    { href: "/booking/?service=rental", label: "Rent a surfboard" },
    { href: "/surf-lessons/", label: "Surf lessons" },
    { href: "/surf-lessons/#packages", label: "3, 5 & 7-day packages" },
    { href: "/pricing/", label: "Prices" },
  ],
  Explore: [
    { href: "/surfing-weligama/", label: "Surfing in Weligama" },
    { href: "/blog/", label: "Surf blog" },
    { href: "/gallery/", label: "Gallery" },
    { href: "/faq/", label: "FAQ" },
  ],
  Company: [
    { href: "/about/", label: "About & crew" },
    { href: "/contact/", label: "Contact" },
    { href: "/rental-terms/", label: "Rental terms" },
    { href: "/privacy-policy/", label: "Privacy policy" },
  ],
} as const;
