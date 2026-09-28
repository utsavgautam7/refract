import { config } from "../config.js";

/**
 * AI video providers.
 *
 * ElevenLabs Image & Video API (preferred when ELEVENLABS_API_KEY is set):
 *   POST /v1/flows/video, then GET /v1/flows/video/{id} until completed.
 *   Docs: https://elevenlabs.io/docs/eleven-api/guides/cookbooks/image-and-video
 * fal.ai queue API (fallback when FAL_KEY is set):
 *   Docs: https://fal.ai/docs/documentation/model-apis/inference/queue
 *
 * API keys stay on the server and are never sent to the browser.
 */

export type ProviderId = "elevenlabs" | "fal";
export type JobState = "queued" | "processing" | "completed" | "failed";

export interface VideoJobInput {
  prompt: string;
  aspectRatio: string;
  duration: number;
}

export interface SubmittedJob {
  requestId: string;
  statusUrl?: string;
  responseUrl?: string;
}

export interface JobRef {
  provider_request_id: string | null;
  status_url: string | null;
  response_url: string | null;
}

export interface JobCheck {
  state: JobState;
  videoUrl?: string;
  /** When the returned videoUrl stops working, if it is a signed URL. */
  urlExpiresAt?: Date;
  error?: string;
}

export interface VideoProvider {
  id: ProviderId;
  model: string;
  label: string;
  durations: number[];
  aspectRatios: string[];
  /** How often the provider allows status checks, in ms. */
  minPollMs: number;
  submit(input: VideoJobInput): Promise<SubmittedJob>;
  check(job: JobRef): Promise<JobCheck>;
}

async function readError(res: Response): Promise<string> {
  const body = await res.text().catch(() => "");
  try {
    const json = JSON.parse(body);
    const d = json.detail ?? json.error ?? json.message;
    if (typeof d === "string") return d;
    if (d && typeof d.message === "string") return d.message;
    if (Array.isArray(d) && d[0]?.msg) return String(d[0].msg);
  } catch {
    // not JSON
  }
  return body.slice(0, 300) || `HTTP ${res.status}`;
}

/* ------------------------------ ElevenLabs ------------------------------ */

const EL_BASE = "https://api.elevenlabs.io/v1/flows/video";
// Signed content URLs expire about an hour after they are issued.
const EL_URL_TTL_MS = 50 * 60 * 1000;

const elevenlabs: VideoProvider = {
  id: "elevenlabs",
  model: config.elevenlabsVideoModel,
  label: "Google Veo 3.1 Fast via ElevenLabs",
  durations: [4, 6, 8],
  aspectRatios: ["9:16", "16:9"],
  minPollMs: 10_000,

  async submit(input) {
    const res = await fetch(EL_BASE, {
      method: "POST",
      headers: { "xi-api-key": config.elevenlabsApiKey, "Content-Type": "application/json" },
      body: JSON.stringify({
        model_id: config.elevenlabsVideoModel,
        prompt: input.prompt,
        aspect_ratio: input.aspectRatio,
        duration_secs: input.duration,
        resolution: "720p",
        generate_audio: true,
        enhance_prompt: true,
        negative_prompt: "blurry, distorted, low quality, watermark, on-screen text, subtitles",
      }),
    });
    if (!res.ok) {
      throw new Error(`Video provider rejected the request: ${await readError(res)}`);
    }
    const data = (await res.json()) as { id: string };
    return { requestId: data.id };
  },

  async check(job) {
    if (!job.provider_request_id) return { state: "failed", error: "Missing generation id" };
    const res = await fetch(`${EL_BASE}/${encodeURIComponent(job.provider_request_id)}`, {
      headers: { "xi-api-key": config.elevenlabsApiKey },
    });
    if (res.status === 404) return { state: "failed", error: "The generation no longer exists." };
    if (!res.ok) throw new Error(`Status check failed: ${await readError(res)}`);
    const d = (await res.json()) as {
      status: "pending" | "generating" | "completed" | "failed";
      content_url?: string;
      failure_reason?: string;
      error_message?: string;
    };
    if (d.status === "completed" && d.content_url) {
      return {
        state: "completed",
        videoUrl: d.content_url,
        urlExpiresAt: new Date(Date.now() + EL_URL_TTL_MS),
      };
    }
    if (d.status === "failed") {
      const reason =
        d.failure_reason === "moderated"
          ? "This prompt was blocked by content moderation. Try describing the scene differently."
          : d.error_message || "The video provider could not generate this video.";
      return { state: "failed", error: reason };
    }
    return { state: d.status === "generating" ? "processing" : "queued" };
  },
};

/* --------------------------------- fal ---------------------------------- */

const FAL_BASE = "https://queue.fal.run";
const falHeaders = () => ({ Authorization: `Key ${config.falKey}`, "Content-Type": "application/json" });

const fal: VideoProvider = {
  id: "fal",
  model: config.falVideoModel,
  label: "Wan 2.5 via fal.ai",
  durations: [5, 10],
  aspectRatios: ["9:16", "16:9", "1:1"],
  minPollMs: 4_000,

  async submit(input) {
    const res = await fetch(`${FAL_BASE}/${config.falVideoModel}`, {
      method: "POST",
      headers: falHeaders(),
      body: JSON.stringify({
        prompt: input.prompt,
        aspect_ratio: input.aspectRatio,
        duration: String(input.duration),
        resolution: "720p",
        negative_prompt: "low resolution, blurry, distorted, watermark, text, worst quality",
        enable_prompt_expansion: false,
        enable_safety_checker: true,
      }),
    });
    if (!res.ok) throw new Error(`Video provider rejected the request: ${await readError(res)}`);
    const d = (await res.json()) as { request_id: string; status_url: string; response_url: string };
    return { requestId: d.request_id, statusUrl: d.status_url, responseUrl: d.response_url };
  },

  async check(job) {
    if (!job.status_url || !job.response_url) return { state: "failed", error: "Missing job URLs" };
    const res = await fetch(job.status_url, { headers: falHeaders() });
    if (res.status >= 400 && res.status < 500) return { state: "failed", error: "The job no longer exists." };
    if (!res.ok) throw new Error(`Status check failed: HTTP ${res.status}`);
    const { status } = (await res.json()) as { status?: string };
    if (status === "COMPLETED") {
      const r = await fetch(job.response_url, { headers: falHeaders() });
      if (!r.ok) return { state: "failed", error: await readError(r) };
      const out = (await r.json()) as { video?: { url?: string } };
      if (!out.video?.url) return { state: "failed", error: "The provider returned no video." };
      return { state: "completed", videoUrl: out.video.url };
    }
    if (status === "FAILED") return { state: "failed", error: "The video provider could not generate this video." };
    return { state: status === "IN_PROGRESS" ? "processing" : "queued" };
  },
};

const PROVIDERS: Record<ProviderId, VideoProvider> = { elevenlabs, fal };

/** The provider used for new videos: ElevenLabs first, then fal. */
export function activeProvider(): VideoProvider | null {
  if (config.elevenlabsApiKey) return elevenlabs;
  if (config.falKey) return fal;
  return null;
}

export function providerById(id: string | null | undefined): VideoProvider | null {
  const p = PROVIDERS[(id as ProviderId) ?? "fal"];
  if (!p) return null;
  // Only usable if its key is still configured.
  if (p.id === "elevenlabs" && !config.elevenlabsApiKey) return null;
  if (p.id === "fal" && !config.falKey) return null;
  return p;
}

/** Credits for a clip: the base price covers 5 seconds, scaled by length. */
export function videoCost(duration: number): number {
  return Math.max(1, Math.round((config.videoCreditCost * duration) / 5));
}
