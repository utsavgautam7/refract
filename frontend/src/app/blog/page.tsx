import type { Metadata } from "next";
import Link from "next/link";
import { PageHero, PageShell } from "@/components/PageShell";
import { BlogCover } from "@/components/BlogCover";
import { Reveal } from "@/components/Reveal";
import { POSTS, formatDate } from "@/lib/blog";

export const metadata: Metadata = {
  title: "Blog | Refract",
  description: "Practical guides on repurposing content, writing better hooks, and publishing across platforms.",
};

export default function BlogPage() {
  const [featured, ...rest] = POSTS;
  return (
    <PageShell>
      <PageHero
        eyebrow="Blog"
        title="Notes on content that travels."
        lead="Practical guides on repurposing, writing hooks, and publishing across every platform."
      />
      <section className="pb-28">
        <div className="container-page">
          <Reveal>
            <Link
              href={`/blog/${featured.slug}`}
              className="card card-hover group grid overflow-hidden md:grid-cols-2"
            >
              <div className="relative">
                <BlogCover kind={featured.cover} className="h-full min-h-[260px]" />
                <span className="absolute left-6 top-6 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
                  Featured
                </span>
              </div>
              <div className="flex flex-col justify-center p-8 sm:p-10">
                <p className="text-xs font-semibold uppercase tracking-wider text-purple-600">
                  {featured.category}
                </p>
                <h2 className="mt-3 text-2xl font-bold tracking-tight text-ink-900 group-hover:text-purple-800">
                  {featured.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-ink-500">{featured.excerpt}</p>
                <p className="mt-6 text-xs text-ink-400">
                  {formatDate(featured.date)}<span aria-hidden="true" className="mx-2 inline-block h-1 w-1 rounded-full bg-ink-300 align-middle" />{featured.readMinutes} min read
                </p>
              </div>
            </Link>
          </Reveal>

          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {rest.map((p, i) => (
              <Reveal key={p.slug} delay={i * 80}>
                <Link href={`/blog/${p.slug}`} className="card card-hover group flex h-full flex-col overflow-hidden">
                  <BlogCover kind={p.cover} className="h-56" />
                  <div className="flex flex-1 flex-col p-7">
                    <p className="text-xs font-semibold uppercase tracking-wider text-purple-600">
                      {p.category}
                    </p>
                    <h2 className="mt-3 text-xl font-bold tracking-tight text-ink-900 group-hover:text-purple-800">
                      {p.title}
                    </h2>
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-ink-500">{p.excerpt}</p>
                    <p className="mt-6 text-xs text-ink-400">
                      {formatDate(p.date)}<span aria-hidden="true" className="mx-2 inline-block h-1 w-1 rounded-full bg-ink-300 align-middle" />{p.readMinutes} min read
                    </p>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </PageShell>
  );
}
