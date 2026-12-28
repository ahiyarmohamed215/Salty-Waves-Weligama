import type { Metadata } from "next";
import { business } from "@/data/business";
import { teamMembers, type TeamMember } from "@/data/team";

/** Build consistent per-page metadata with canonical URL and Open Graph. */
export function pageMetadata({
  title,
  description,
  path,
  image = "/images/og/og-default.jpg",
}: {
  title: string;
  description: string;
  path: string; // must start and end with "/"
  image?: string;
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      url: path,
      title,
      description,
      siteName: business.name,
      locale: "en_GB",
      images: [{ url: image, width: 1200, height: 630, alt: title }],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

function personJsonLd(member: TeamMember) {
  return {
    "@type": "Person",
    "@id": `${business.url}/about/#${member.id}`,
    name: member.name,
    jobTitle: member.role,
    description: member.bio,
    ...(member.photo ? { image: `${business.url}${member.photo}` } : {}),
    url: `${business.url}/about/#team`,
    worksFor: { "@id": `${business.url}/#business` },
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${business.url}/#website`,
    url: `${business.url}/`,
    name: business.name,
    alternateName: business.shortName,
    publisher: { "@id": `${business.url}/#business` },
  };
}

export function localBusinessJsonLd() {
  const founders = teamMembers.filter((m) => /founder|owner/i.test(m.role));
  const crew = teamMembers.filter((m) => !/founder|owner/i.test(m.role));

  return {
    "@context": "https://schema.org",
    "@type": ["SportingGoodsStore", "LocalBusiness"],
    "@id": `${business.url}/#business`,
    name: business.name,
    alternateName: business.shortName,
    description: business.description,
    url: business.url,
    telephone: business.phoneHref.replace("tel:", ""),
    email: business.email,
    logo: {
      "@type": "ImageObject",
      url: `${business.url}/logo/logo-badge.png`,
      width: 512,
      height: 512,
    },
    image: `${business.url}/images/og/og-default.jpg`,
    priceRange: "LKR",
    paymentAccepted: "Cash",
    currenciesAccepted: "LKR, USD, EUR, INR",
    foundingLocation: {
      "@type": "Place",
      name: `${business.address.locality}, ${business.address.countryName}`,
    },
    areaServed: {
      "@type": "Place",
      name: "Weligama Bay, Southern Province, Sri Lanka",
    },
    knowsAbout: [
      "Surfboard Rental",
      "Surf Lessons",
      "Weligama Bay Surfing",
      "Multi-Day Surf Packages",
    ],
    founder: founders.map(personJsonLd),
    employee: crew.map(personJsonLd),
    contactPoint: {
      "@type": "ContactPoint",
      telephone: business.phoneHref.replace("tel:", ""),
      email: business.email,
      contactType: "customer service",
      areaServed: business.address.country,
      availableLanguage: ["English", "Sinhala"],
    },
    address: {
      "@type": "PostalAddress",
      streetAddress: business.address.street,
      addressLocality: business.address.locality,
      addressRegion: business.address.region,
      postalCode: business.address.postalCode,
      addressCountry: business.address.country,
    },
    geo: { "@type": "GeoCoordinates", latitude: business.geo.lat, longitude: business.geo.lng },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
        opens: business.hours.open,
        closes: business.hours.close,
      },
    ],
    sameAs: [business.social.instagram, business.social.facebook, business.social.tiktok, business.social.tripadvisor],
  };
}

export function aboutPageJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    "@id": `${business.url}/about/#webpage`,
    url: `${business.url}/about/`,
    name: `About ${business.name} — Ownership & Team`,
    description: `Meet the founders, owners and surf crew behind ${business.name} on Weligama Bay, Sri Lanka.`,
    isPartOf: { "@id": `${business.url}/#website` },
    about: { "@id": `${business.url}/#business` },
    mainEntity: { "@id": `${business.url}/#business` },
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: `${business.url}${it.path}`,
    })),
  };
}
