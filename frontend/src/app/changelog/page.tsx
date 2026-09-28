import type { Metadata } from "next";
import { PageHero, PageShell } from "@/components/PageShell";
import { Reveal } from "@/components/Reveal";

export const metadata: Metadata = {
  title: "Changelog | Refract",
  description: "New features and improvements to Refract.",
};

const releases = [
  {
    version: "1.3",
    date: "September 28, 2026",
    title: "AI video generator and a new design",
    items: [
      "New AI video generator: describe a scene, let the AI write a cinematic prompt, and render a 4 to 8 second clip with sound, vertical or landscape.",
      "Credits are refunded automatically when a video render fails.",
      "Redesigned website and dashboard with real platform logos on every tool.",
      "New About, Blog, Contact, Terms, Privacy, and Security pages.",
      "Free plan credits now refill every 30 days.",
    ],
  },
  {
    version: "1.2",
    date: "September 28, 2026",
    title: "Seven new writing tools",
    items: [
      "Added YouTube Script, Shorts and Reels Script, Video Hook Ideas, Blog Post Outline, Cold Email, Ad Copy, and Product Description.",
      "Tools are now grouped into Video, Social, Writing, and Marketing.",
      "Download any output as a text file and see word and character counts.",
      "Search your history and reuse any previous input in one click.",
    ],
  },
  {
    version: "1.1",
    date: "September 28, 2026",
    title: "Google sign in, variations, and favorites",
    items: [
      "Sign in with your Google account.",
      "Generate up to three variations of the same request.",
      "Star favorites and filter your history.",
      "Rewritten prompts for sharper hooks and cleaner, platform native structure.",
    ],
  },
  {
    version: "1.0",
    date: "September 28, 2026",
    title: "Refract launches",
    items: [
      "Repurpose one source into X threads, LinkedIn posts, newsletters, blog intros, YouTube descriptions, and Instagram captions.",
      "Five tones: professional, casual, witty, inspirational, and bold.",
      "Email and password accounts with credit based usage.",
    ],
  },
];

export default function ChangelogPage() {
  return (
    <PageShell>
      <PageHero
        eyebrow="Changelog"
        title="What is new."
        lead="Every feature and improvement we ship, newest first."
      />
      <section className="pb-28">
        <div className="container-page">
          <ol className="relative mx-auto max-w-3xl space-y-8 border-l border-ink-200 pl-8 sm:pl-10">
            {releases.map((r, i) => (
              <Reveal as="li" key={r.version} delay={i * 60} className="relative">
                <span className="absolute -left-[41px] top-7 grid h-4 w-4 place-items-center rounded-full border-4 border-[#fbfbfd] bg-purple-600 sm:-left-[49px]" />
                <div className="card p-8">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="rounded-full bg-purple-50 px-3 py-1 text-xs font-bold text-purple-700">
                      v{r.version}
                    </span>
                    <time className="text-sm text-ink-400">{r.date}</time>
                  </div>
                  <h2 className="mt-4 text-xl font-bold text-ink-900">{r.title}</h2>
                  <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-ink-600 marker:text-purple-400">
                    {r.items.map((it) => (
                      <li key={it}>{it}</li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>
    </PageShell>
  );
}
