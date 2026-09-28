"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { ToolIcon } from "@/components/ToolIcon";
import { VideoStudio } from "@/components/VideoStudio";
import { toolById } from "@/lib/tools";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import type { ChannelMeta, Generation, Meta } from "@/lib/types";

const CATEGORIES: ChannelMeta["category"][] = ["Video", "Social", "Writing", "Marketing"];

const PLACEHOLDERS: Record<string, string> = {
  youtube_script:
    "Describe your video idea. Example: A beginner friendly video on how to start investing with 100 dollars a month.",
  shorts_script: "Describe the short video. Example: 3 mistakes people make when learning to code.",
  video_hooks: "What is the video about? Example: How I grew a newsletter to 10,000 readers.",
  cold_email:
    "Describe your offer and who you are emailing. Example: We build Shopify stores for local bakeries.",
  ad_copy: "Describe the product and the audience. Example: A budgeting app for freelancers.",
  product_description: "Describe the product. Example: Noise cancelling earbuds with 30 hour battery.",
  blog_outline: "What is the post about? Example: A guide to remote onboarding for small teams.",
};

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
      className="rounded-lg px-2.5 py-1 text-xs font-medium text-ink-600 hover:bg-ink-100 hover:text-ink-900"
    >
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

function StarIcon({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 20 20" className="h-4 w-4" fill={filled ? "currentColor" : "none"}>
      <path
        d="M10 2.5l2.09 4.24 4.68.68-3.39 3.3.8 4.66L10 13.98l-4.18 2.2.8-4.66-3.39-3.3 4.68-.68L10 2.5z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function download(filename: string, text: string) {
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

const wordCount = (s: string) => (s.trim() ? s.trim().split(/\s+/).length : 0);

export default function DashboardPage() {
  const { user, loading, setUser } = useAuth();
  const router = useRouter();

  const [meta, setMeta] = useState<Meta | null>(null);
  const [mode, setMode] = useState<"write" | "video">("write");
  const [category, setCategory] = useState<ChannelMeta["category"]>("Video");
  const [source, setSource] = useState("");
  const [channel, setChannel] = useState("youtube_script");
  const [tone, setTone] = useState("professional");
  const [variations, setVariations] = useState(1);
  const [results, setResults] = useState<Generation[]>([]);
  const [history, setHistory] = useState<Generation[]>([]);
  const [historyFilter, setHistoryFilter] = useState<"all" | "favorites">("all");
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  useEffect(() => {
    if (!user) return;
    api.meta().then(setMeta).catch(() => {});
    api.history().then((res) => setHistory(res.history)).catch(() => {});
  }, [user]);

  const channelsInCategory = useMemo(
    () => meta?.channels.filter((c) => c.category === category) ?? [],
    [meta, category]
  );

  const selectCategory = (cat: ChannelMeta["category"]) => {
    setCategory(cat);
    const first = meta?.channels.find((c) => c.category === cat);
    if (first) setChannel(first.id);
  };

  const generate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setResults([]);
    setGenerating(true);
    try {
      const res = await api.generate(source, channel, tone, variations);
      setResults(res.generations);
      setUser(res.user);
      setHistory((h) => [...res.generations, ...h]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Generation failed");
    } finally {
      setGenerating(false);
    }
  };

  const toggleFavorite = async (gen: Generation) => {
    const next = !gen.favorite;
    setHistory((h) => h.map((g) => (g.id === gen.id ? { ...g, favorite: next } : g)));
    setResults((r) => r.map((g) => (g.id === gen.id ? { ...g, favorite: next } : g)));
    try {
      await api.setFavorite(gen.id, next);
    } catch {
      setHistory((h) => h.map((g) => (g.id === gen.id ? { ...g, favorite: !next } : g)));
    }
  };

  const removeGeneration = async (id: string) => {
    setHistory((h) => h.filter((g) => g.id !== id));
    setResults((r) => r.filter((g) => g.id !== id));
    try {
      await api.deleteGeneration(id);
    } catch {
      api.history().then((res) => setHistory(res.history)).catch(() => {});
    }
  };

  const reuse = (g: Generation) => {
    if (g.source) setSource(g.source);
    const c = meta?.channels.find((x) => x.id === g.channel);
    if (c) {
      setCategory(c.category);
      setChannel(c.id);
    }
    setTone(g.tone);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const channelLabel = (id: string) => meta?.channels.find((c) => c.id === id)?.label ?? id;

  const filteredHistory = useMemo(() => {
    const q = search.trim().toLowerCase();
    return history.filter((g) => {
      if (historyFilter === "favorites" && !g.favorite) return false;
      if (!q) return true;
      return (
        g.output.toLowerCase().includes(q) || channelLabel(g.channel).toLowerCase().includes(q)
      );
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [history, historyFilter, search, meta]);

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-[#fbfbfd]">
        <Navbar />
        <p className="container-page py-24 text-center text-ink-500">Loading</p>
      </div>
    );
  }

  const outOfCredits = user.credits < variations;
  const selected = meta?.channels.find((c) => c.id === channel);

  return (
    <div className="min-h-screen bg-[#fbfbfd]">
      <Navbar />
      <div className="container-page py-10">
        {/* Header and usage */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-ink-900">
              Welcome back, {user.name.split(" ")[0]}
            </h1>
            <p className="mt-1 text-sm text-ink-500">
              Pick a tool, drop in your idea, and generate.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="card px-5 py-3 text-center">
              <div className="text-2xl font-bold text-purple-600">{user.credits}</div>
              <div className="text-xs text-ink-500">credits left</div>
            </div>
            <div className="card px-5 py-3 text-center">
              <div className="text-2xl font-bold capitalize text-ink-900">{user.plan}</div>
              <Link href="/pricing" className="text-xs font-medium text-purple-600 hover:text-purple-700">
                View plans
              </Link>
            </div>
          </div>
        </div>

        <div className="mb-6 inline-flex rounded-full border border-ink-200 bg-white p-1 shadow-sm">
          {([
            ["write", "Writing tools"],
            ["video", "AI Video"],
          ] as const).map(([m, label]) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`rounded-full px-5 py-2 text-sm font-semibold transition-all duration-200 ${
                mode === m ? "bg-purple-600 text-white shadow-sm" : "text-ink-500 hover:text-ink-900"
              }`}
            >
              {label}
              {m === "video" && (
                <span className={`ml-2 rounded-full px-1.5 py-0.5 text-[10px] font-bold uppercase ${mode === m ? "bg-white/20" : "bg-purple-100 text-purple-700"}`}>
                  New
                </span>
              )}
            </button>
          ))}
        </div>

        {mode === "video" ? (
          <VideoStudio meta={meta} user={user} onUser={setUser} />
        ) : (
        <>
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Generator */}
          <div className="card p-6">
            <form onSubmit={generate} className="space-y-6">
              <div>
                <label className="label">Tool</label>
                <div className="flex gap-1 rounded-xl border border-ink-200 bg-ink-50 p-1 text-sm">
                  {CATEGORIES.map((cat) => (
                    <button
                      type="button"
                      key={cat}
                      onClick={() => selectCategory(cat)}
                      className={`flex-1 rounded-lg px-3 py-1.5 font-medium transition ${
                        category === cat
                          ? "bg-white text-purple-700 shadow-sm"
                          : "text-ink-500 hover:text-ink-800"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {channelsInCategory.map((c) => (
                    <button
                      type="button"
                      key={c.id}
                      onClick={() => setChannel(c.id)}
                      className={`rounded-xl border px-3 py-2.5 text-left transition ${
                        channel === c.id
                          ? "border-purple-500 bg-purple-50"
                          : "border-ink-200 bg-white hover:border-ink-300"
                      }`}
                    >
                      <span className="flex items-start gap-3">
                        <ToolIcon brands={toolById(c.id)?.brands ?? []} size="sm" />
                        <span className="min-w-0">
                          <span
                            className={`block text-sm font-semibold ${
                              channel === c.id ? "text-purple-700" : "text-ink-800"
                            }`}
                          >
                            {c.label}
                          </span>
                          <span className="block text-xs text-ink-500">{c.description}</span>
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="label">
                  {selected?.category === "Video" || selected?.category === "Marketing"
                    ? "Your idea"
                    : "Source material"}
                </label>
                <textarea
                  className="input min-h-[150px] resize-y"
                  placeholder={
                    PLACEHOLDERS[channel] ??
                    "Paste a blog post, transcript, or describe your idea in a few sentences."
                  }
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                  required
                  minLength={10}
                  maxLength={8000}
                />
                <p className="mt-1 text-right text-xs text-ink-400">{source.length} / 8000</p>
              </div>

              <div>
                <label className="label">Tone</label>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {meta?.tones.map((t) => (
                    <button
                      type="button"
                      key={t.id}
                      onClick={() => setTone(t.id)}
                      className={`rounded-xl border px-3 py-2 text-left text-sm transition ${
                        tone === t.id
                          ? "border-purple-500 bg-purple-50 text-purple-800"
                          : "border-ink-200 bg-white text-ink-700 hover:border-ink-300"
                      }`}
                    >
                      <span className="block font-medium">{t.label}</span>
                      <span className="block text-xs text-ink-500">{t.description}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="label">Variations</label>
                <div className="flex gap-2">
                  {[1, 2, 3].map((n) => (
                    <button
                      type="button"
                      key={n}
                      onClick={() => setVariations(n)}
                      className={`flex-1 rounded-xl border px-3 py-2 text-sm font-medium transition ${
                        variations === n
                          ? "border-purple-500 bg-purple-50 text-purple-800"
                          : "border-ink-200 bg-white text-ink-600 hover:border-ink-300"
                      }`}
                    >
                      {n} {n === 1 ? "version" : "versions"}
                    </button>
                  ))}
                </div>
                <p className="mt-1 text-xs text-ink-400">
                  Uses {variations} {variations === 1 ? "credit" : "credits"}.
                </p>
              </div>

              {error && <p className="text-sm text-red-600">{error}</p>}
              {outOfCredits && (
                <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                  Not enough credits.{" "}
                  <Link href="/pricing" className="font-semibold underline">
                    Upgrade your plan
                  </Link>{" "}
                  to keep generating.
                </p>
              )}

              <button
                type="submit"
                disabled={generating || outOfCredits}
                className="btn-primary w-full py-3"
              >
                {generating ? "Generating" : `Generate ${selected?.label ?? ""}`}
              </button>
            </form>
          </div>

          {/* Output */}
          <div className="card flex flex-col p-6">
            <h2 className="text-lg font-semibold text-ink-900">Output</h2>
            {generating ? (
              <div className="mt-4 space-y-3">
                {Array.from({ length: variations }).map((_, i) => (
                  <div key={i} className="animate-pulse rounded-xl border border-ink-200 p-4">
                    <div className="h-3 w-24 rounded bg-ink-200" />
                    <div className="mt-4 space-y-2">
                      <div className="h-3 w-full rounded bg-ink-100" />
                      <div className="h-3 w-11/12 rounded bg-ink-100" />
                      <div className="h-3 w-4/5 rounded bg-ink-100" />
                    </div>
                  </div>
                ))}
              </div>
            ) : results.length > 0 ? (
              <div className="mt-4 space-y-4">
                {results.map((r, i) => (
                  <div key={r.id} className="rounded-xl border border-ink-200 bg-white p-4">
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-xs font-semibold text-purple-700">
                        {results.length > 1 ? `Version ${i + 1}` : channelLabel(r.channel)}
                        <span className="ml-2 font-normal text-ink-400">
                          {wordCount(r.output)} words, {r.output.length} characters
                        </span>
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => toggleFavorite(r)}
                          className={`rounded-lg p-1.5 hover:bg-ink-100 ${
                            r.favorite ? "text-purple-600" : "text-ink-400"
                          }`}
                          aria-label="Save to favorites"
                        >
                          <StarIcon filled={!!r.favorite} />
                        </button>
                        <button
                          onClick={() => download(`${r.channel}.txt`, r.output)}
                          className="rounded-lg px-2.5 py-1 text-xs font-medium text-ink-600 hover:bg-ink-100 hover:text-ink-900"
                        >
                          Download
                        </button>
                        <CopyButton text={r.output} />
                      </div>
                    </div>
                    <pre className="scroll-thin max-h-[28rem] overflow-auto whitespace-pre-wrap font-sans text-sm leading-relaxed text-ink-700">
                      {r.output}
                    </pre>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-4 grid min-h-[280px] flex-1 place-items-center rounded-xl border border-dashed border-ink-300 bg-ink-50 text-sm text-ink-400">
                Your generated content will appear here.
              </div>
            )}
          </div>
        </div>

        {/* History */}
        <div className="mt-12">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-ink-900">History</h2>
            <div className="flex flex-wrap items-center gap-3">
              <input
                className="input w-56 py-2"
                placeholder="Search history"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <div className="flex gap-1 rounded-xl border border-ink-200 bg-white p-1 text-sm">
                {(["all", "favorites"] as const).map((f) => (
                  <button
                    key={f}
                    onClick={() => setHistoryFilter(f)}
                    className={`rounded-lg px-3 py-1 font-medium capitalize ${
                      historyFilter === f ? "bg-purple-50 text-purple-700" : "text-ink-500"
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {filteredHistory.length === 0 ? (
            <p className="text-sm text-ink-500">
              {historyFilter === "favorites"
                ? "No favorites yet. Star a generation to save it here."
                : search
                  ? "Nothing matches your search."
                  : "No generations yet."}
            </p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {filteredHistory.map((h) => (
                <div key={h.id} className="card p-4">
                  <div className="mb-2 flex items-center justify-between text-xs text-ink-500">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-purple-100 px-2 py-0.5 font-semibold text-purple-700">
                        {channelLabel(h.channel)}
                      </span>
                      <span className="capitalize">{h.tone}</span>
                      <span>{new Date(h.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center gap-0.5">
                      <button
                        onClick={() => toggleFavorite(h)}
                        className={`rounded-lg p-1.5 hover:bg-ink-100 ${
                          h.favorite ? "text-purple-600" : "text-ink-400"
                        }`}
                        aria-label="Favorite"
                      >
                        <StarIcon filled={!!h.favorite} />
                      </button>
                      <button
                        onClick={() => reuse(h)}
                        className="rounded-lg px-2 py-1 text-xs font-medium text-ink-600 hover:bg-ink-100"
                      >
                        Reuse
                      </button>
                      <CopyButton text={h.output} />
                      <button
                        onClick={() => removeGeneration(h.id)}
                        className="rounded-lg p-1.5 text-ink-400 hover:bg-red-50 hover:text-red-600"
                        aria-label="Delete"
                      >
                        <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none">
                          <path
                            d="M4 6h12M8 6V4h4v2M6 6l1 10h6l1-10"
                            stroke="currentColor"
                            strokeWidth="1.4"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </button>
                    </div>
                  </div>
                  <pre className="scroll-thin max-h-40 overflow-auto whitespace-pre-wrap font-sans text-sm leading-relaxed text-ink-600">
                    {h.output}
                  </pre>
                </div>
              ))}
            </div>
          )}
        </div>
        </>
        )}
      </div>
    </div>
  );
}
