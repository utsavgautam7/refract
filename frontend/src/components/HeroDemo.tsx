"use client";

import { useEffect, useState } from "react";
import { ToolIcon } from "@/components/ToolIcon";
import type { BrandName } from "@/components/BrandIcons";

interface Sample {
  key: string;
  label: string;
  brands: BrandName[];
  lines: string[];
}

// Illustrative sample outputs for the product preview.
const SAMPLES: Sample[] = [
  {
    key: "youtube",
    label: "YouTube Script",
    brands: ["youtube"],
    lines: [
      "HOOK (0:00 to 0:30)",
      "You do not need a content team. You need one good idea and a system that turns it into ten posts.",
      "SECTION 1: WHY MOST CREATORS BURN OUT (0:30)",
      "[B-roll: calendar full of empty slots] Writing from scratch for every platform is the real bottleneck...",
    ],
  },
  {
    key: "x",
    label: "X Thread",
    brands: ["x"],
    lines: [
      "1/ You wrote one great article last month. Then it disappeared.",
      "2/ Here is how to turn that single piece into a week of posts without writing anything new.",
      "3/ Start with the one sentence you would underline. That is your hook.",
    ],
  },
  {
    key: "linkedin",
    label: "LinkedIn Post",
    brands: ["linkedin"],
    lines: [
      "Most teams do not have a content problem. They have a distribution problem.",
      "We published 4 articles last quarter. Each one was seen once and forgotten.",
      "So we changed one habit: every piece now ships in five formats on day one.",
    ],
  },
  {
    key: "email",
    label: "Cold Email",
    brands: ["gmail"],
    lines: [
      "Subject: A faster way to fill your content calendar",
      "Hi [First name], I noticed [Company] publishes a strong blog every week...",
      "Would a 15 minute call next Tuesday be useful?",
    ],
  },
];

export function HeroDemo() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  // Cycle through samples until the visitor interacts.
  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => setActive((i) => (i + 1) % SAMPLES.length), 4200);
    return () => clearInterval(t);
  }, [paused]);

  const sample = SAMPLES[active];

  return (
    <div className="relative mx-auto mt-16 max-w-5xl">
      <div className="absolute -inset-x-6 -top-8 bottom-0 -z-10 rounded-[3rem] bg-gradient-to-b from-purple-200/50 via-purple-100/30 to-transparent blur-2xl" />
      <div className="overflow-hidden rounded-[2rem] border border-ink-200/80 bg-white shadow-lift">
        <div className="flex items-center justify-between border-b border-ink-100 px-5 py-3.5">
          <div className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-ink-200" />
            <span className="h-2.5 w-2.5 rounded-full bg-ink-200" />
            <span className="h-2.5 w-2.5 rounded-full bg-ink-200" />
          </div>
          <span className="text-xs font-medium text-ink-400">Product preview</span>
          <span className="w-10" />
        </div>

        <div className="grid md:grid-cols-[0.9fr_1.1fr]">
          <div className="border-b border-ink-100 p-6 text-left md:border-b-0 md:border-r">
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">Your idea</p>
            <p className="mt-3 rounded-2xl bg-ink-50 p-4 text-sm leading-relaxed text-ink-700">
              Most creators write one good piece and never reuse it. Show how one article can
              become a week of content across every platform.
            </p>
            <p className="mt-6 text-xs font-semibold uppercase tracking-wider text-ink-400">
              Choose a tool
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {SAMPLES.map((s, i) => (
                <button
                  key={s.key}
                  onClick={() => {
                    setActive(i);
                    setPaused(true);
                  }}
                  className={`flex items-center gap-2.5 rounded-2xl border px-3 py-2.5 text-left text-sm font-medium transition-all duration-200 ${
                    i === active
                      ? "border-purple-300 bg-purple-50 text-purple-800"
                      : "border-ink-200 text-ink-600 hover:border-ink-300"
                  }`}
                >
                  <ToolIcon brands={s.brands} size="sm" />
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="p-6 text-left">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-purple-600">
                Generated {sample.label}
              </p>
              <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                Done in seconds
              </span>
            </div>
            <div key={sample.key} className="mt-4 min-h-[220px] space-y-3">
              {sample.lines.map((line, i) => (
                <p
                  key={i}
                  className="animate-fadeup text-sm leading-relaxed text-ink-700"
                  style={{ animationDelay: `${i * 120}ms` }}
                >
                  {line}
                </p>
              ))}
            </div>
            <div className="mt-4 flex gap-1.5">
              {SAMPLES.map((s, i) => (
                <span
                  key={s.key}
                  className={`h-1 rounded-full transition-all duration-500 ${
                    i === active ? "w-8 bg-purple-500" : "w-3 bg-ink-200"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
