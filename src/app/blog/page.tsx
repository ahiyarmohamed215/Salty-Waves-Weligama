import Link from "next/link";
import { ArrowUpRight, Clock } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { Container } from "@/components/ui/Primitives";
import { TiltCard } from "@/components/ui/TiltCard";
import { CtaBand } from "@/components/ui/CtaBand";
import { blogPosts } from "@/data/blog";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Weligama Surf Blog & Rental Guides",
  description:
    "Practical guides to renting a surfboard in Weligama, choosing your board size, softboard vs longboard vs shortboard, and Sri Lanka's south-coast surf seasons.",
  path: "/blog/",
});

export default function BlogIndexPage() {
  return (
    <>
      <PageHero
        eyebrow="Guides & tips"
        title="The Salty Waves blog"
        intro="Short, practical reads on choosing the right surfboard, planning around Weligama's seasons and making the most of your water time."
        crumbs={[{ name: "Blog", path: "/blog/" }]}
      />

      <section className="py-16 sm:py-24">
        <Container>
          <div className="grid gap-8 md:grid-cols-2">
            {blogPosts.map((post) => (
              <TiltCard key={post.slug} max={5} className="reveal rounded-[2rem]">
                <article className="relative flex h-full flex-col overflow-hidden rounded-[2rem] bg-white shadow-soft ring-1 ring-ocean/8 transition-shadow hover:shadow-lift">
                  <div className="relative aspect-[16/9] overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={post.image}
                      alt={post.imageAlt}
                      width={1200}
                      height={675}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute left-4 top-4 rounded-full bg-ocean/85 px-3 py-1 text-xs font-bold text-white backdrop-blur">
                      {post.category}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-7">
                    <p className="flex items-center gap-2 text-xs font-semibold text-ink/55">
                      <time dateTime={post.date}>
                        {new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(
                          new Date(`${post.date}T00:00:00Z`),
                        )}
                      </time>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" /> {post.readMinutes} min read
                      </span>
                    </p>
                    <h2 className="mt-3 text-2xl font-bold leading-snug text-ocean">
                      <Link href={`/blog/${post.slug}/`} className="after:absolute after:inset-0">
                        {post.title}
                      </Link>
                    </h2>
                    <p className="mt-3 flex-1 leading-relaxed text-ink/70">{post.excerpt}</p>
                    <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-sunset">
                      Read guide <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>
                </article>
              </TiltCard>
            ))}
          </div>
        </Container>
      </section>

      <CtaBand />
    </>
  );
}
