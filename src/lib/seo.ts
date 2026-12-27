import type { Metadata } from "next";
import { business } from "@/data/business";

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

export function localBusinessJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "SportingGoodsStore",
    "@id": `${business.url}/#business`,
    name: business.name,
    description: business.description,
    url: business.url,
    telephone: business.phoneHref.replace("tel:", ""),
    email: business.email,
    logo: `${business.url}/logo/logo-badge.png`,
    image: `${business.url}/images/og/og-default.jpg`,
    priceRange: "LKR",
    paymentAccepted: "Cash",
    currenciesAccepted: "LKR, USD, EUR, INR",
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
