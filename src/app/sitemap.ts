import type { MetadataRoute } from "next";
import { boards } from "@/data/boards";
import { blogPosts } from "@/data/blog";
import { business } from "@/data/business";

export const dynamic = "force-static";

const staticRoutes: { path: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] }[] = [
  { path: "/", priority: 1.0, changeFrequency: "weekly" },
  { path: "/surfboard-rental-weligama/", priority: 0.95, changeFrequency: "weekly" },
  { path: "/pricing/", priority: 0.9, changeFrequency: "weekly" },
  { path: "/booking/", priority: 0.9, changeFrequency: "monthly" },
  { path: "/surf-lessons/", priority: 0.8, changeFrequency: "monthly" },
  { path: "/surfing-weligama/", priority: 0.8, changeFrequency: "monthly" },
  { path: "/blog/", priority: 0.75, changeFrequency: "weekly" },
  { path: "/gallery/", priority: 0.7, changeFrequency: "monthly" },
  { path: "/about/", priority: 0.65, changeFrequency: "monthly" },
  { path: "/faq/", priority: 0.7, changeFrequency: "monthly" },
  { path: "/contact/", priority: 0.75, changeFrequency: "monthly" },
  { path: "/privacy-policy/", priority: 0.3, changeFrequency: "yearly" },
  { path: "/rental-terms/", priority: 0.3, changeFrequency: "yearly" },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const base = business.url.replace(/\/$/, "");

  const pages: MetadataRoute.Sitemap = staticRoutes.map((r) => ({
    url: `${base}${r.path}`,
    lastModified: now,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));

  const boardPages: MetadataRoute.Sitemap = boards.map((b) => ({
    url: `${base}/surfboard-rental-weligama/${b.slug}/`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  const postPages: MetadataRoute.Sitemap = blogPosts.map((p) => ({
    url: `${base}/blog/${p.slug}/`,
    lastModified: new Date(`${p.date}T00:00:00Z`),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [...pages, ...boardPages, ...postPages];
}
