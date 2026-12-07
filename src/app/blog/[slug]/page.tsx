import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock } from "lucide-react";
import { blogPosts, getBlogPost } from "@/data/blog";
import { pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/layout/PageHero";
import { Container } from "@/components/ui/Primitives";
import { CtaBand } from "@/components/ui/CtaBand";
import { JsonLd } from "@/components/seo/JsonLd";
import { articleJsonLd } from "@/components/content/articleJsonLd";

export const dynamicParams = false;

export function generateStaticParams() {
  return blogPosts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) return { title: "Article not found" };
  return pageMetadata({
    title: post.title,
    description: post.excerpt,
    path: `/blog/${post.slug}/`,
  });
}

export default async function BlogArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) notFound();

  const related = blogPosts.filter((p) => p.slug !== post.slug).slice(0, 2);
  const formattedDate = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${post.date}T00:00:00Z`));

  return (
    <>
      <JsonLd
        data={articleJsonLd({
          headline: post.title,
          description: post.excerpt,
          path: `/blog/${post.slug}/`,
          datePublished: post.date,
        })}
      />

      <PageHero
        eyebrow={post.category}
        title={post.title}
        intro={post.excerpt}
        crumbs={[
          { name: "Blog", path: "/blog/" },
          { name: post.title, path: `/blog/${post.slug}/` },
        ]}
      >
        <div className="flex flex-wrap items-center gap-5 text-sm text-white/80">
          <Link href="/blog/" className="inline-flex items-center gap-1.5 font-semibold hover:text-white">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All articles
          </Link>
          <span aria-hidden="true">·</span>
          <time dateTime={post.date}>{formattedDate}</time>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-4 w-4" aria-hidden="true" /> {post.readMinutes} min read
          </span>
        </div>
      </PageHero>

      <article className="py-16 sm:py-24">
        <Container className="max-w-4xl">
          <figure className="overflow-hidden rounded-[2rem] shadow-lift">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={post.image}
              alt={post.imageAlt}
              width={1200}
              height={675}
              className="aspect-[16/9] w-full object-cover"
            />
          </figure>

          <div className="mt-12 space-y-10 rounded-[2rem] bg-white p-7 shadow-soft ring-1 ring-ocean/8 sm:p-12">
            {post.sections.map((sec) => (
              <section key={sec.heading}>
                <h2 className="text-2xl font-bold text-ocean sm:text-3xl">{sec.heading}</h2>
                <div className="mt-4 space-y-4 text-base leading-relaxed text-ink/80 sm:text-lg">
                  {sec.paragraphs.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </div>
                {sec.list && (
                  <ul className="mt-4 space-y-2.5 rounded-2xl bg-sand-50 p-5 text-sm leading-relaxed text-ink/80 sm:text-base">
                    {sec.list.map((li) => (
                      <li key={li} className="flex items-start gap-3">
                        <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-sunset" aria-hidden="true" />
                        <span>{li}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-ocean/10 pt-8 text-sm">
              <Link href="/surfboard-rental-weligama/" className="font-bold text-teal hover:underline">
                Browse our rental boards →
              </Link>
              <Link href="/booking/?board=help-me-choose" className="font-bold text-sunset hover:underline">
                Not sure? Help me choose →
              </Link>
            </div>
          </div>

          {/* Related articles */}
          <aside className="mt-16" aria-label="Related guides">
            <h2 className="text-2xl font-bold text-ocean">More Weligama surf guides</h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              {related.map((r) => (
                <Link
                  key={r.slug}
                  href={`/blog/${r.slug}/`}
                  className="group rounded-3xl bg-white p-6 shadow-soft ring-1 ring-ocean/8 transition-[translate,box-shadow] hover:-translate-y-0.5 hover:shadow-lift"
                >
                  <p className="text-xs font-bold uppercase tracking-wider text-teal">{r.category}</p>
                  <h3 className="mt-2 text-xl font-bold text-ocean group-hover:text-teal">{r.title}</h3>
                  <p className="mt-2 text-sm text-ink/65">{r.excerpt}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-sunset">
                    Read article <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </aside>
        </Container>
      </article>

      <CtaBand />
    </>
  );
}
