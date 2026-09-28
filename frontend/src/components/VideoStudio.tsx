"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { BrandIcon } from "@/components/BrandIcons";
import { api } from "@/lib/api";
import type { Meta, User, VideoJob } from "@/lib/types";

interface Props {
  meta: Meta | null;
  user: User;
  onUser: (u: User) => void;
}

const ASPECT_INFO: Record<string, { label: string; hint: string; box: string }> = {
  "9:16": { label: "Vertical", hint: "Shorts, Reels, TikTok", box: "h-7 w-4" },
  "16:9": { label: "Landscape", hint: "YouTube", box: "h-4 w-7" },
  "1:1": { label: "Square", hint: "Feed posts", box: "h-5 w-5" },
};

const STATUS_LABEL: Record<VideoJob["status"], string> = {
  queued: "In queue",
  processing: "Rendering",
  completed: "Ready",
  failed: "Failed",
};

const aspectClass = (a: string) =>
  a === "9:16" ? "aspect-[9/16]" : a === "1:1" ? "aspect-square" : "aspect-video";

export function VideoStudio({ meta, user, onUser }: Props) {
  const enabled = meta?.video.enabled ?? false;
  const durations = meta?.video.durations ?? [4, 6, 8];
  const aspects = meta?.video.aspectRatios ?? ["9:16", "16:9"];
  const costOf = (d: number) => meta?.video.costs?.[String(d)] ?? Math.round(((meta?.video.creditCost ?? 10) * d) / 5);

  const [idea, setIdea] = useState("");
  const [prompt, setPrompt] = useState("");
  const [aspect, setAspect] = useState("9:16");
  const [duration, setDuration] = useState(4);
  const [writing, setWriting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [videos, setVideos] = useState<VideoJob[]>([]);
  const onUserRef = useRef(onUser);
  onUserRef.current = onUser;

  const cost = costOf(duration);

  // Snap selections to what the active video model supports.
  useEffect(() => {
    if (!durations.includes(duration)) setDuration(durations[0]);
    if (!aspects.includes(aspect)) setAspect(aspects[0]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meta]);

  useEffect(() => {
    api.videos().then((r) => setVideos(r.videos)).catch(() => {});
  }, []);

  // Poll any videos that are still rendering.
  const pending = videos.filter((v) => v.status === "queued" || v.status === "processing");
  const pendingKey = pending.map((v) => v.id).join(",");
  const poll = useCallback(async () => {
    for (const id of pendingKey.split(",").filter(Boolean)) {
      try {
        const r = await api.video(id);
        setVideos((list) => list.map((v) => (v.id === id ? r.video : v)));
        if (r.user && r.video.status !== "queued" && r.video.status !== "processing") {
          onUserRef.current(r.user);
        }
      } catch {
        // try again on the next tick
      }
    }
  }, [pendingKey]);

  useEffect(() => {
    if (!pendingKey) return;
    const t = setInterval(poll, 8000);
    return () => clearInterval(t);
  }, [pendingKey, poll]);

  const writePrompt = async () => {
    setError("");
    setWriting(true);
    try {
      const r = await api.videoPrompt(idea, aspect);
      setPrompt(r.prompt);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not write a prompt");
    } finally {
      setWriting(false);
    }
  };

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const r = await api.createVideo(prompt || idea, aspect, duration);
      setVideos((list) => [r.video, ...list]);
      onUser(r.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start the video");
      api.me().then((r) => onUser(r.user)).catch(() => {});
      api.videos().then((r) => setVideos(r.videos)).catch(() => {});
    } finally {
      setSubmitting(false);
    }
  };

  const remove = async (id: string) => {
    setVideos((list) => list.filter((v) => v.id !== id));
    await api.deleteVideo(id).catch(() => api.videos().then((r) => setVideos(r.videos)));
  };

  const finalPrompt = (prompt || idea).trim();
  const notEnough = user.credits < cost;
  const limit = user.videoLimit;
  const remaining = limit === null ? null : Math.max(limit - user.videosUsed, 0);
  const limitReached = remaining === 0;

  return (
    <div className="grid gap-6 lg:grid-cols-[1.05fr_1fr]">
      <form onSubmit={create} className="card space-y-6 p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-ink-900">AI Video Generator</h2>
            <p className="mt-1 text-sm text-ink-500">
              Describe a scene. Let AI write the prompt, then render a short clip.
            </p>
          </div>
          <div className="flex">
            {(["youtubeshorts", "tiktok", "instagram"] as const).map((b, i) => (
              <span
                key={b}
                className={`grid h-9 w-9 place-items-center rounded-xl border border-ink-200 bg-white ${i ? "-ml-2" : ""}`}
              >
                <BrandIcon name={b} className="h-4 w-4" />
              </span>
            ))}
          </div>
        </div>

        {limit !== null && (
          <div
            className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm ${
              limitReached
                ? "border-ink-200 bg-ink-50 text-ink-600"
                : "border-purple-200 bg-purple-50 text-purple-800"
            }`}
          >
            <span>
              {limitReached
                ? "You have used your free AI video. More videos come with paid plans."
                : `Free plan: ${remaining} of ${limit} AI video${limit === 1 ? "" : "s"} left.`}
            </span>
            {limitReached && (
              <Link href="/pricing" className="flex-none font-semibold text-purple-700 hover:text-purple-800">
                See plans
              </Link>
            )}
          </div>
        )}

        {!enabled && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            Video rendering is being set up and will be available soon. You can already write
            and save video prompts below.
          </div>
        )}

        <div>
          <label htmlFor="v-idea" className="label">
            Your idea
          </label>
          <textarea
            id="v-idea"
            className="input min-h-[96px] resize-y"
            placeholder="Example: a cozy coffee shop on a rainy morning, steam rising from a cup"
            value={idea}
            onChange={(e) => setIdea(e.target.value)}
            maxLength={1000}
          />
          <button
            type="button"
            onClick={writePrompt}
            disabled={writing || idea.trim().length < 5}
            className="btn-secondary mt-3 py-2"
          >
            {writing ? "Writing prompt" : "Write a cinematic prompt with AI (free)"}
          </button>
        </div>

        <div>
          <label htmlFor="v-prompt" className="label">
            Video prompt
          </label>
          <textarea
            id="v-prompt"
            className="input min-h-[130px] resize-y"
            placeholder="The AI written prompt appears here. You can edit it before rendering."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            maxLength={1500}
          />
          <p className="mt-1 text-right text-xs text-ink-400">{prompt.length} / 1500</p>
        </div>

        <div>
          <span className="label">Format</span>
          <div className={`grid gap-2 ${aspects.length === 3 ? "grid-cols-3" : "grid-cols-2"}`}>
            {aspects.map((id) => ({ id, ...(ASPECT_INFO[id] ?? { label: id, hint: "", box: "h-5 w-5" }) })).map((a) => (
              <button
                type="button"
                key={a.id}
                onClick={() => setAspect(a.id)}
                className={`flex flex-col items-center gap-2 rounded-2xl border px-3 py-3 text-center transition ${
                  aspect === a.id
                    ? "border-purple-400 bg-purple-50"
                    : "border-ink-200 bg-white hover:border-ink-300"
                }`}
              >
                <span
                  className={`${a.box} rounded-[4px] border-2 ${
                    aspect === a.id ? "border-purple-600" : "border-ink-400"
                  }`}
                />
                <span className="text-sm font-semibold text-ink-800">{a.label}</span>
                <span className="text-[11px] text-ink-500">{a.hint}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className="label">Length</span>
          <div className="flex gap-2">
            {durations.map((d) => (
              <button
                type="button"
                key={d}
                onClick={() => setDuration(d)}
                className={`flex-1 rounded-2xl border px-3 py-2.5 text-sm font-medium transition ${
                  duration === d
                    ? "border-purple-400 bg-purple-50 text-purple-800"
                    : "border-ink-200 bg-white text-ink-600 hover:border-ink-300"
                }`}
              >
                {d}s, {costOf(d)} credits
              </button>
            ))}
          </div>
        </div>

        {error && (
          <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        )}
        {enabled && notEnough && !limitReached && (
          <p className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            This video needs {cost} credits and you have {user.credits}. Credits refill every 30
            days. <Link href="/pricing" className="font-semibold underline">See plans</Link>
          </p>
        )}

        <button
          type="submit"
          disabled={!enabled || limitReached || submitting || finalPrompt.length < 10 || notEnough}
          className="btn-primary w-full py-3"
        >
          {!enabled
            ? "Video rendering coming soon"
            : limitReached
              ? "Free video used"
              : submitting
              ? "Starting render"
              : `Generate video (${cost} credits)`}
        </button>
        <p className="text-center text-xs text-ink-400">
          {meta?.video.provider ? `Made with ${meta.video.provider}, with sound. ` : ""}Rendering takes 1 to 3 minutes. If a render fails, your credits and video are returned.
        </p>
      </form>

      <div className="card flex flex-col p-6 sm:p-8">
        <h2 className="text-lg font-bold text-ink-900">Your videos</h2>
        {videos.length === 0 ? (
          <div className="mt-4 grid min-h-[320px] flex-1 place-items-center rounded-3xl border border-dashed border-ink-300 bg-ink-50 px-6 text-center text-sm text-ink-400">
            Videos you generate will appear here.
          </div>
        ) : (
          <div className="scroll-thin mt-4 grid max-h-[46rem] gap-4 overflow-y-auto pr-1 sm:grid-cols-2">
            {videos.map((v) => (
              <div key={v.id} className="overflow-hidden rounded-3xl border border-ink-200 bg-white">
                <div className={`relative ${aspectClass(v.aspectRatio)} max-h-80 w-full bg-ink-900`}>
                  {v.status === "completed" && v.videoUrl ? (
                    <video
                      src={v.videoUrl}
                      controls
                      playsInline
                      preload="metadata"
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <div className="absolute inset-0 grid place-items-center bg-gradient-to-br from-purple-600 to-purple-900 p-4 text-center">
                      <div>
                        {v.status === "failed" ? (
                          <p className="text-sm font-semibold text-white">Render failed</p>
                        ) : (
                          <>
                            <span className="mx-auto block h-8 w-8 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                            <p className="mt-3 text-sm font-semibold text-white">
                              {STATUS_LABEL[v.status]}
                            </p>
                          </>
                        )}
                      </div>
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <div className="flex items-center justify-between text-xs">
                    <span
                      className={`rounded-full px-2 py-0.5 font-semibold ${
                        v.status === "completed"
                          ? "bg-emerald-50 text-emerald-700"
                          : v.status === "failed"
                            ? "bg-red-50 text-red-700"
                            : "bg-purple-50 text-purple-700"
                      }`}
                    >
                      {STATUS_LABEL[v.status]}
                    </span>
                    <span className="text-ink-400">
                      {v.aspectRatio}, {v.duration}s
                    </span>
                  </div>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-ink-600">{v.prompt}</p>
                  {v.error && <p className="mt-2 text-xs text-red-600">{v.error}</p>}
                  <div className="mt-3 flex gap-2">
                    {v.status === "completed" && v.videoUrl && (
                      <a
                        href={v.videoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        download
                        className="rounded-full bg-ink-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-ink-700"
                      >
                        Download
                      </a>
                    )}
                    {(v.status === "completed" || v.status === "failed") && (
                      <button
                        onClick={() => remove(v.id)}
                        className="rounded-full px-3 py-1.5 text-xs font-medium text-ink-500 hover:bg-red-50 hover:text-red-600"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
