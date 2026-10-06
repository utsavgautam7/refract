import type { Metadata } from "next";
import Link from "next/link";
import { PageHero, PageShell } from "@/components/PageShell";
import { Reveal } from "@/components/Reveal";

export const metadata: Metadata = {
  title: "About | SecurAI",
  description: "Why we built SecurAI and the principles behind it.",
};

const principles = [
  {
    title: "Write like a person",
    body: "Every tool follows strict writing rules: a real hook, concrete detail, and no filler phrases. If a draft reads like a template, we consider that a bug.",
  },
  {
    title: "Respect each platform",
    body: "A LinkedIn post is not a tweet with more words. Each tool knows the length, structure, and rhythm its platform rewards.",
  },
  {
    title: "Be honest about limits",
    body: "Clear credit costs, refunds when a video fails, and no fake reviews or inflated numbers on this site.",
  },
  {
    title: "Your content stays yours",
    body: "We store what you generate so you can find it again, you can delete it at any time, and we never sell it.",
  },
];

export default function AboutPage() {
  return (
    <PageShell>
      <PageHero
        eyebrow="About"
        title="Good ideas deserve more than one post."
        lead="SecurAI exists because most great content gets published once and forgotten. We make it easy to take one idea and give it a life on every channel."
      />

      <section className="pb-20">
        <div className="container-page">
          <Reveal className="card prose-cf mx-auto max-w-3xl p-8 sm:p-12">
            <h2>Why we built it</h2>
            <p>
              SecurAI, built by Secur AI Pvt. Ltd., helps creators, marketers, and small teams
              turn one idea into content for every channel. Start with an article, transcript,
              or rough notes, then choose the format and tone you need. The platform creates
              drafts for X, LinkedIn, newsletters, YouTube, Instagram, email, and more, so you
              can spend less time rewriting and more time sharing your work.
            </p>
            <p>
              Writing the first version of an idea is the hard, valuable part. Rewriting it for
              five different platforms is repetitive work that eats the time you would rather
              spend on the next idea. So most people skip it, and their best thinking reaches a
              fraction of the audience it could.
            </p>
            <p>
              SecurAI takes that second part off your plate. Paste an article, a transcript,
              or a couple of sentences, and get a YouTube script, an X thread, a LinkedIn post, a
              newsletter section, or a cold email that already fits the platform. With the AI
              video generator you can turn the same idea into a short clip for Shorts, Reels, and
              TikTok.
            </p>
            <h2>What we are building next</h2>
            <p>
              Paid plans with higher limits, saved brand voice presets, longer videos, and team
              workspaces. You can follow along on the <Link href="/changelog">changelog</Link>.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="pb-28">
        <div className="container-page">
          <Reveal className="mx-auto max-w-2xl text-center">
            <h2 className="h-section">What we care about</h2>
          </Reveal>
          <div className="mt-12 grid gap-4 md:grid-cols-2">
            {principles.map((p, i) => (
              <Reveal key={p.title} delay={i * 80}>
                <div className="card card-hover h-full p-8">
                  <span className="font-mono text-sm font-semibold text-purple-600">
                    0{i + 1}
                  </span>
                  <h3 className="mt-3 text-lg font-bold text-ink-900">{p.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-500">{p.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <div className="mt-14 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/register" className="btn-primary px-7 py-3">
              Start free
            </Link>
            <Link href="/contact" className="btn-secondary px-7 py-3">
              Contact us
            </Link>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
