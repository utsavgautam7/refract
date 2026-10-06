import Link from "next/link";
import { BrandIcon } from "@/components/BrandIcons";
import { HeroDemo } from "@/components/HeroDemo";
import { PageShell } from "@/components/PageShell";
import { PricingCards } from "@/components/PricingCards";
import { Reveal } from "@/components/Reveal";
import { ToolIcon } from "@/components/ToolIcon";
import { PLATFORM_STRIP, TOOLS, VIDEO_TOOL, type ToolCategory } from "@/lib/tools";
import { BRANDS } from "@/components/BrandIcons";

const CATEGORY_ORDER: ToolCategory[] = ["Video", "Social", "Writing", "Marketing"];

const steps = [
  {
    n: "01",
    title: "Bring one idea",
    body: "Paste an article, a transcript, or two sentences about what you want to say.",
  },
  {
    n: "02",
    title: "Pick a tool and a tone",
    body: "Choose from 13 formats and five voices. Each tool follows the rules of its platform.",
  },
  {
    n: "03",
    title: "Publish everywhere",
    body: "Copy, download, or regenerate. Everything is saved to your searchable history.",
  },
];

const faqs = [
  {
    q: "What can SecurAI write?",
    a: "Thirteen formats across four groups. Video: YouTube scripts, Shorts and Reels scripts, video hook ideas, and YouTube descriptions. Social: X threads, LinkedIn posts, and Instagram captions. Writing: newsletter sections, blog outlines, and blog intros. Marketing: cold emails, ad copy, and product descriptions.",
  },
  {
    q: "How does the AI video generator work?",
    a: "Describe a scene in a few words. SecurAI can expand it into a detailed cinematic prompt, then renders a 4, 6, or 8 second clip with sound, vertical or landscape. A 4 second clip uses 8 credits. Free accounts can make 1 AI video. If a render fails, the credits and the video allowance are returned automatically.",
  },
  {
    q: "Is it really free?",
    a: "Yes. The Free plan includes 20 credits that refill every 30 days, every writing tool, and 1 AI video. No credit card is required. Paid plans with higher limits are coming soon.",
  },
  {
    q: "What does a credit cost?",
    a: "One text generation uses one credit. Asking for three variations uses three credits. An AI video uses 8, 12, or 16 credits for 4, 6, or 8 seconds.",
  },
  {
    q: "Is my content private?",
    a: "Your inputs and outputs are stored in your account so you can find them later, and you can delete any item at any time. We never sell your data. Read the privacy policy for the full details.",
  },
  {
    q: "Can I sign in with Google?",
    a: "Yes. Create an account with an email and password, or continue with Google in one click.",
  },
];

function ArrowRight() {
  return (
    <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" aria-hidden="true">
      <path
        d="M4 10h12M11 5l5 5-5 5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Check() {
  return (
    <svg viewBox="0 0 20 20" className="mt-0.5 h-5 w-5 flex-none text-purple-600" fill="none" aria-hidden="true">
      <circle cx="10" cy="10" r="9" className="fill-purple-50" stroke="none" />
      <path d="M6 10.5 8.7 13 14 7.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function HomePage() {
  return (
    <PageShell>
      {/* Hero */}
      <section className="relative overflow-hidden pb-24 pt-14 sm:pb-32 sm:pt-20">
        <div className="bg-dots absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_at_top,#000_25%,transparent_70%)]" />
        <div className="container-page text-center">
          <Link href="/#video" className="eyebrow animate-fadeup hover:border-purple-300">
            <span className="rounded-full bg-purple-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
              New
            </span>
            AI video generator is here
            <ArrowRight />
          </Link>
          <h1 className="h-hero mx-auto mt-7 max-w-4xl animate-fadeup">
            One idea<span className="-ml-[0.09em]">.</span>
            <br />
            <span className="bg-gradient-to-r from-purple-700 to-purple-500 bg-clip-text text-transparent">
              Every channel<span className="-ml-[0.09em]">.</span>
            </span>
          </h1>
          <p className="lead mx-auto mt-6 max-w-2xl animate-fadeup">
            Turn a single idea into YouTube scripts, threads, LinkedIn posts, newsletters, cold
            emails, ad copy, and short AI videos. Written the way each platform expects.
          </p>
          <div className="mt-10 flex animate-fadeup flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/register" className="btn-primary px-7 py-3.5 text-base">
              Start free
              <ArrowRight />
            </Link>
            <Link href="/#tools" className="btn-secondary px-7 py-3.5 text-base">
              Explore the tools
            </Link>
          </div>
          <p className="mt-5 text-sm text-ink-400">Free plan. No credit card required.</p>

          <HeroDemo />
        </div>
      </section>

      {/* Platform strip */}
      <section className="border-y border-ink-200/70 bg-white py-10">
        <p className="text-center text-sm font-medium text-ink-400">
          Writes natively for the platforms you already use
        </p>
        <div className="mask-fade-x mt-7 overflow-hidden">
          <div className="flex w-max animate-marquee gap-4 hover:[animation-play-state:paused]">
            {[...PLATFORM_STRIP, ...PLATFORM_STRIP].map((b, i) => (
              <span
                key={`${b}-${i}`}
                className="flex items-center gap-2.5 rounded-full border border-ink-200/80 bg-white px-5 py-2.5 text-sm font-semibold text-ink-700"
              >
                <BrandIcon name={b} className="h-5 w-5" />
                {BRANDS[b].title}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Tools */}
      <section id="tools" className="section scroll-mt-20">
        <div className="container-page">
          <Reveal className="mx-auto max-w-2xl text-center">
            <span className="eyebrow">13 writing tools</span>
            <h2 className="h-section mt-5">Written the way each platform expects.</h2>
            <p className="lead mt-5">
              Every channel has its own rules for length, structure, and rhythm. Each tool is
              tuned for its platform so your content lands natively wherever it goes.
            </p>
          </Reveal>

          <div className="mt-16 space-y-14">
            {CATEGORY_ORDER.map((cat) => (
              <div key={cat}>
                <Reveal className="mb-5 flex items-center gap-4">
                  <h3 className="text-sm font-bold uppercase tracking-[0.18em] text-ink-400">
                    {cat}
                  </h3>
                  <span className="h-px flex-1 bg-ink-200/80" />
                </Reveal>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {TOOLS.filter((t) => t.category === cat).map((t, i) => (
                    <Reveal key={t.id} delay={i * 70}>
                      <div className="card card-hover h-full p-6">
                        <ToolIcon brands={t.brands} />
                        <h4 className="mt-5 text-base font-bold text-ink-900">{t.label}</h4>
                        <p className="mt-2 text-sm leading-relaxed text-ink-500">{t.blurb}</p>
                      </div>
                    </Reveal>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI video */}
      <section id="video" className="scroll-mt-20 px-3 sm:px-5">
        <div className="mx-auto max-w-[80rem] overflow-hidden rounded-[2.5rem] bg-ink-900 py-20 sm:py-28">
          <div className="container-page grid items-center gap-14 lg:grid-cols-2">
            <Reveal>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1 text-xs font-semibold text-purple-200">
                New tool
              </span>
              <h2 className="mt-5 text-3xl font-bold tracking-[-0.03em] text-white sm:text-[2.75rem] sm:leading-[1.1]">
                {VIDEO_TOOL.label}
              </h2>
              <p className="mt-5 text-base leading-relaxed text-ink-300 sm:text-lg">
                Describe a scene and get a short AI generated clip for Shorts, Reels, and TikTok.
                SecurAI writes the cinematic prompt for you, then renders the video.
              </p>
              <ul className="mt-8 space-y-4">
                {[
                  "Turn a rough idea into a detailed video prompt with one click",
                  "Render 4 to 8 second clips with sound, vertical or landscape",
                  "Your first video is free, and failed renders are refunded",
                  "Every video is saved to your library for download",
                ].map((f) => (
                  <li key={f} className="flex items-start gap-3 text-sm text-ink-200">
                    <svg viewBox="0 0 20 20" className="mt-0.5 h-5 w-5 flex-none" fill="none" aria-hidden="true">
                      <circle cx="10" cy="10" r="9" fill="rgba(167,139,250,0.18)" />
                      <path d="M6 10.5 8.7 13 14 7.5" stroke="#c4b5fd" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    {f}
                  </li>
                ))}
              </ul>
              <Link href="/register" className="btn mt-10 bg-white px-6 py-3 text-ink-900 hover:-translate-y-0.5 hover:bg-purple-50">
                Make your free video
                <ArrowRight />
              </Link>
            </Reveal>

            <Reveal delay={120} className="flex justify-center">
              <div className="relative">
                <div className="absolute -inset-10 rounded-full bg-purple-600/30 blur-3xl" />
                <div className="relative flex gap-4">
                  <div className="w-52 overflow-hidden rounded-[2rem] border border-white/10 bg-ink-800 p-2 sm:w-60">
                    <div className="relative aspect-[9/16] overflow-hidden rounded-[1.5rem] bg-gradient-to-br from-purple-500 via-purple-700 to-purple-950">
                      <div className="absolute inset-0 opacity-40 [background:radial-gradient(circle_at_30%_25%,rgba(255,255,255,0.7),transparent_35%),radial-gradient(circle_at_75%_80%,rgba(255,255,255,0.35),transparent_40%)]" />
                      <div className="absolute inset-x-4 bottom-4 rounded-2xl bg-black/35 p-3 backdrop-blur-md">
                        <p className="text-[11px] leading-snug text-white/90">
                          A slow dolly shot through a neon lit city street at night, soft rain,
                          reflections on the pavement.
                        </p>
                        <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/20">
                          <div className="h-full w-2/3 rounded-full bg-white" />
                        </div>
                        <p className="mt-2 text-[10px] font-medium text-white/70">Rendering 9:16</p>
                      </div>
                    </div>
                  </div>
                  <div className="hidden flex-col justify-center gap-3 sm:flex">
                    {VIDEO_TOOL.brands.map((b) => (
                      <span key={b} className="grid h-12 w-12 place-items-center rounded-2xl bg-white shadow-lg">
                        <BrandIcon name={b} className="h-6 w-6" />
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Features bento */}
      <section id="features" className="section scroll-mt-20">
        <div className="container-page">
          <Reveal className="max-w-2xl">
            <span className="eyebrow">Built for real workflows</span>
            <h2 className="h-section mt-5">More than a prompt box.</h2>
            <p className="lead mt-5">
              Everything around the writing is handled too, so you can go from idea to
              published without switching tabs.
            </p>
          </Reveal>

          <div className="mt-14 grid gap-4 md:grid-cols-6">
            <Reveal className="md:col-span-4">
              <div className="card h-full p-8">
                <h3 className="text-lg font-bold text-ink-900">Five voices, one brand</h3>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-500">
                  Pick professional, casual, witty, inspirational, or bold. The writing rules stay
                  strict: real hooks, no filler, no cliches.
                </p>
                <div className="mt-8 flex flex-wrap gap-2">
                  {["Professional", "Casual", "Witty", "Inspirational", "Bold"].map((t, i) => (
                    <span
                      key={t}
                      className={`rounded-full border px-4 py-2 text-sm font-medium ${
                        i === 2
                          ? "border-purple-300 bg-purple-50 text-purple-700"
                          : "border-ink-200 text-ink-600"
                      }`}
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </Reveal>
            <Reveal className="md:col-span-2" delay={80}>
              <div className="card h-full bg-gradient-to-br from-purple-600 to-purple-800 p-8 text-white">
                <h3 className="text-lg font-bold">Fast by design</h3>
                <p className="mt-2 text-sm leading-relaxed text-purple-100">
                  Runs on Groq inference, so most drafts come back in seconds.
                </p>
                <p className="mt-8 text-5xl font-extrabold tracking-tight">Seconds</p>
                <p className="text-sm text-purple-200">not hours</p>
              </div>
            </Reveal>
            <Reveal className="md:col-span-2" delay={80}>
              <div className="card h-full p-8">
                <h3 className="text-lg font-bold text-ink-900">Up to 3 variations</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-500">
                  Generate several takes at once and keep the one that fits.
                </p>
                <div className="mt-6 space-y-2">
                  {[92, 76, 84].map((w, i) => (
                    <div key={i} className="rounded-2xl border border-ink-200 p-3">
                      <div className="h-2 rounded-full bg-ink-200" style={{ width: `${w}%` }} />
                      <div className="mt-2 h-2 w-1/2 rounded-full bg-ink-100" />
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
            <Reveal className="md:col-span-2" delay={140}>
              <div className="card h-full p-8">
                <h3 className="text-lg font-bold text-ink-900">History that stays useful</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-500">
                  Search everything you have made, star favorites, and reuse any input.
                </p>
                <div className="mt-6 rounded-2xl border border-ink-200 px-4 py-3 text-sm text-ink-400">
                  Search history
                </div>
              </div>
            </Reveal>
            <Reveal className="md:col-span-2" delay={200}>
              <div className="card h-full p-8">
                <h3 className="text-lg font-bold text-ink-900">Clear, fair credits</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-500">
                  One credit per text generation. Failed videos are refunded. Balances refill
                  every 30 days.
                </p>
                <div className="mt-6 flex items-end gap-2">
                  <span className="text-4xl font-extrabold text-ink-900">20</span>
                  <span className="pb-1.5 text-sm text-ink-400">free credits</span>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="section scroll-mt-20 bg-white">
        <div className="container-page">
          <Reveal className="mx-auto max-w-2xl text-center">
            <span className="eyebrow">How it works</span>
            <h2 className="h-section mt-5">From idea to published in three steps.</h2>
          </Reveal>
          <div className="relative mt-16 grid gap-6 md:grid-cols-3">
            <div className="absolute left-[16%] right-[16%] top-8 hidden h-px bg-gradient-to-r from-purple-200 via-purple-300 to-purple-200 md:block" />
            {steps.map((s, i) => (
              <Reveal key={s.n} delay={i * 120} className="relative text-center">
                <span className="relative mx-auto grid h-16 w-16 place-items-center rounded-full border-4 border-white bg-purple-600 text-lg font-bold text-white shadow-lift">
                  {s.n}
                </span>
                <h3 className="mt-6 text-lg font-bold text-ink-900">{s.title}</h3>
                <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-ink-500">
                  {s.body}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing preview */}
      <section id="pricing" className="section scroll-mt-20">
        <div className="container-page">
          <Reveal className="mx-auto max-w-2xl text-center">
            <span className="eyebrow">Pricing</span>
            <h2 className="h-section mt-5">Start free today.</h2>
            <p className="lead mt-5">
              The Free plan includes every tool. Paid plans with higher limits are coming soon.
            </p>
          </Reveal>
          <Reveal className="mt-14">
            <PricingCards />
          </Reveal>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="section scroll-mt-20 bg-white">
        <div className="container-page grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <Reveal>
            <span className="eyebrow">FAQ</span>
            <h2 className="h-section mt-5">Questions, answered.</h2>
            <p className="lead mt-5">
              Something else on your mind?{" "}
              <Link href="/contact" className="font-semibold text-purple-700 hover:text-purple-800">
                Get in touch
              </Link>
              .
            </p>
          </Reveal>
          <Reveal delay={100}>
            <div className="space-y-3">
              {faqs.map((f) => (
                <details
                  key={f.q}
                  className="group rounded-3xl border border-ink-200/80 bg-[#fbfbfd] px-6 py-5 transition-colors open:border-purple-200 open:bg-white"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left font-semibold text-ink-900">
                    {f.q}
                    <span className="grid h-8 w-8 flex-none place-items-center rounded-full border border-ink-200 text-ink-500 transition-transform duration-300 group-open:rotate-45 group-open:border-purple-300 group-open:text-purple-600">
                      <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" aria-hidden="true">
                        <path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                      </svg>
                    </span>
                  </summary>
                  <p className="mt-3 pr-10 text-sm leading-relaxed text-ink-500">{f.a}</p>
                </details>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* CTA */}
      <section className="section">
        <div className="container-page">
          <Reveal>
            <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-purple-600 via-purple-700 to-purple-900 px-8 py-16 text-center sm:px-16 sm:py-20">
              <div className="absolute inset-0 opacity-30 [background:radial-gradient(circle_at_15%_20%,rgba(255,255,255,0.35),transparent_35%),radial-gradient(circle_at_85%_90%,rgba(255,255,255,0.25),transparent_40%)]" />
              <h2 className="relative mx-auto max-w-2xl text-3xl font-bold tracking-[-0.03em] text-white sm:text-5xl">
                Your next week of content is one idea away.
              </h2>
              <p className="relative mx-auto mt-5 max-w-xl text-purple-100">
                Create a free account and generate your first script, thread, or video in under a
                minute.
              </p>
              <div className="relative mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link href="/register" className="btn bg-white px-7 py-3.5 text-base text-purple-800 hover:-translate-y-0.5 hover:bg-purple-50">
                  Start free
                  <ArrowRight />
                </Link>
                <Link href="/pricing" className="btn border border-white/30 px-7 py-3.5 text-base text-white hover:bg-white/10">
                  See pricing
                </Link>
              </div>
              <ul className="relative mx-auto mt-10 flex flex-wrap justify-center gap-x-8 gap-y-3 text-sm text-purple-50">
                {["20 free credits", "No credit card", "Every tool included"].map((t) => (
                  <li key={t} className="flex items-center gap-2">
                    <Check />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>
    </PageShell>
  );
}
