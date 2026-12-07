export const mainNav = [
  { href: "/surfboard-rental-weligama/", label: "Boards" },
  { href: "/surf-lessons/", label: "Surf Sessions" },
  { href: "/pricing/", label: "Pricing" },
  { href: "/surfing-weligama/", label: "Weligama Guide" },
  { href: "/gallery/", label: "Gallery" },
  { href: "/about/", label: "About" },
  { href: "/contact/", label: "Contact" },
] as const;

export const footerNav = {
  Rent: [
    { href: "/surfboard-rental-weligama/", label: "All boards" },
    { href: "/pricing/", label: "Rental prices" },
    { href: "/booking/", label: "Send an enquiry" },
    { href: "/rental-terms/", label: "Rental terms" },
  ],
  Explore: [
    { href: "/surf-lessons/", label: "Beach surf sessions" },
    { href: "/surfing-weligama/", label: "Surfing in Weligama" },
    { href: "/blog/", label: "Surf blog" },
    { href: "/gallery/", label: "Gallery" },
  ],
  Company: [
    { href: "/about/", label: "About us" },
    { href: "/faq/", label: "FAQ" },
    { href: "/contact/", label: "Contact" },
    { href: "/privacy-policy/", label: "Privacy policy" },
  ],
} as const;
