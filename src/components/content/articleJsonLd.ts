import { business } from "@/data/business";

/** Article structured data (no fabricated authors, ratings or claims). */
export function articleJsonLd({
  headline,
  description,
  path,
  datePublished,
  dateModified,
  image = "/images/og/og-default.jpg",
}: {
  headline: string;
  description: string;
  path: string;
  datePublished?: string;
  dateModified?: string;
  image?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline,
    description,
    mainEntityOfPage: { "@type": "WebPage", "@id": `${business.url}${path}` },
    url: `${business.url}${path}`,
    image: `${business.url}${image}`,
    inLanguage: "en",
    ...(datePublished ? { datePublished } : {}),
    ...(dateModified || datePublished ? { dateModified: dateModified ?? datePublished } : {}),
    author: { "@type": "Organization", name: business.name, url: business.url },
    publisher: { "@type": "Organization", name: business.name, url: business.url },
  };
}
