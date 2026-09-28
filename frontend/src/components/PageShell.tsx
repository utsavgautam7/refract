import type { ReactNode } from "react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";

export function PageShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

interface HeroProps {
  eyebrow: string;
  title: string;
  lead?: string;
  meta?: string;
  children?: ReactNode;
}

export function PageHero({ eyebrow, title, lead, meta, children }: HeroProps) {
  return (
    <section className="relative overflow-hidden pb-12 pt-16 sm:pb-16 sm:pt-24">
      <div className="bg-dots absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_at_top,#000_20%,transparent_70%)]" />
      <div className="container-page">
        <div className="mx-auto max-w-3xl text-center">
          <span className="eyebrow animate-fadeup">{eyebrow}</span>
          <h1 className="mt-5 animate-fadeup text-4xl font-extrabold tracking-[-0.035em] text-ink-900 sm:text-5xl">
            {title}
          </h1>
          {lead && <p className="lead mx-auto mt-5 max-w-2xl animate-fadeup">{lead}</p>}
          {meta && <p className="mt-4 text-sm text-ink-400">{meta}</p>}
          {children}
        </div>
      </div>
    </section>
  );
}

export interface DocSection {
  heading: string;
  paragraphs?: string[];
  list?: string[];
}

/** Renders structured long-form content (legal, security) with a side index. */
export function DocBody({ sections }: { sections: DocSection[] }) {
  const slug = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  return (
    <section className="pb-24">
      <div className="container-page grid gap-12 lg:grid-cols-[220px_1fr]">
        <aside className="hidden lg:block">
          <nav className="sticky top-28 space-y-1 text-sm">
            <p className="mb-3 font-semibold text-ink-900">On this page</p>
            {sections.map((s) => (
              <a
                key={s.heading}
                href={`#${slug(s.heading)}`}
                className="block rounded-lg py-1 text-ink-500 transition-colors hover:text-purple-700"
              >
                {s.heading}
              </a>
            ))}
          </nav>
        </aside>
        <article className="card prose-cf p-8 sm:p-12">
          {sections.map((s) => (
            <div key={s.heading} id={slug(s.heading)} className="scroll-mt-28">
              <h2>{s.heading}</h2>
              {s.paragraphs?.map((p, i) => <p key={i}>{p}</p>)}
              {s.list && (
                <ul>
                  {s.list.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </article>
      </div>
    </section>
  );
}
