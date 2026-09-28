import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BlogCover } from "@/components/BlogCover";
import { PageShell } from "@/components/PageShell";
import { POSTS, formatDate, getPost } from "@/lib/blog";

interface Props {
  params: { slug: string };
}

export function generateStaticParams() {
  return POSTS.map((p) => ({ slug: p.slug }));
}

export const dynamicParams = false;

export function generateMetadata({ params }: Props): Metadata {
  const post = getPost(params.slug);
  if (!post) return { title: "Post not found | Refract" };
  return {
    title: `${post.title} | Refract`,
    description: post.excerpt,
    openGraph: { title: post.title, description: post.excerpt, type: "article" },
  };
}

export default function PostPage({ params }: Props) {
  const post = getPost(params.slug);
  if (!post) notFound();

  const others = POSTS.filter((p) => p.slug !== post.slug).slice(0, 2);

  return (
    <PageShell>
      <article className="pb-20 pt-14 sm:pt-20">
        <div className="container-page">
          <div className="mx-auto max-w-2xl">
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 text-sm font-medium text-ink-500 hover:text-purple-700"
            >
              <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" aria-hidden="true">
                <path d="M16 10H4M9 5 4 10l5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              All posts
            </Link>
            <p className="mt-8 text-xs font-semibold uppercase tracking-wider text-purple-600">
              {post.category}
            </p>
            <h1 className="mt-3 text-4xl font-extrabold tracking-[-0.03em] text-ink-900 sm:text-5xl sm:leading-[1.1]">
              {post.title}
            </h1>
            <p className="mt-5 text-sm text-ink-400">
              <time dateTime={post.date}>{formatDate(post.date)}</time><span aria-hidden="true" className="mx-2 inline-block h-1 w-1 rounded-full bg-ink-300 align-middle" />{post.readMinutes} min read
            </p>

            <BlogCover kind={post.cover} className="mt-10 h-64 rounded-3xl sm:h-72" />

            <div className="prose-cf mt-10">
              {post.body.map((b, i) => {
                if (b.type === "h2") return <h2 key={i}>{b.text}</h2>;
                if (b.type === "ul")
                  return (
                    <ul key={i}>
                      {b.items.map((it) => (
                        <li key={it}>{it}</li>
                      ))}
                    </ul>
                  );
                if (b.type === "quote")
                  return (
                    <blockquote
                      key={i}
                      className="my-10 border-l-4 border-purple-400 pl-6 text-xl font-semibold leading-snug text-ink-900"
                    >
                      {b.text}
                    </blockquote>
                  );
                return <p key={i}>{b.text}</p>;
              })}
            </div>

            <div className="mt-14 rounded-3xl bg-gradient-to-br from-purple-600 to-purple-900 p-8 text-white sm:p-10">
              <h2 className="text-2xl font-bold">Try it on your next idea</h2>
              <p className="mt-2 text-purple-100">
                Paste one piece of content and get it in every format. Free to start.
              </p>
              <Link href="/register" className="btn mt-6 bg-white text-purple-800 hover:bg-purple-50">
                Start free
              </Link>
            </div>
          </div>

          {others.length > 0 && (
            <div className="mx-auto mt-20 max-w-4xl">
              <h2 className="text-lg font-bold text-ink-900">Keep reading</h2>
              <div className="mt-5 grid gap-4 md:grid-cols-2">
                {others.map((p) => (
                  <Link key={p.slug} href={`/blog/${p.slug}`} className="card card-hover p-6">
                    <p className="text-xs font-semibold uppercase tracking-wider text-purple-600">
                      {p.category}
                    </p>
                    <h3 className="mt-2 font-bold text-ink-900">{p.title}</h3>
                    <p className="mt-2 text-sm text-ink-500">{p.excerpt}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </article>
    </PageShell>
  );
}
