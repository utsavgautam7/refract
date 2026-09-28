import { Router } from "express";
import { z } from "zod";
import { config, isVideoConfigured } from "../config.js";
import { query, queryOne } from "../db.js";
import { requireAuth, type AuthedRequest } from "../middleware/auth.js";
import { toPublicUser } from "../services/auth.js";
import { writeVideoPrompt } from "../services/groq.js";
import { activeProvider, providerById, videoCost } from "../services/video.js";
import { PLANS, type UserRow } from "../types.js";

export const videoRouter = Router();

interface VideoRow {
  id: string;
  user_id: string;
  prompt: string;
  aspect_ratio: string;
  duration: number;
  model: string;
  provider: string;
  video_url_expires_at: string | null;
  status: "queued" | "processing" | "completed" | "failed";
  provider_request_id: string | null;
  status_url: string | null;
  response_url: string | null;
  video_url: string | null;
  error: string | null;
  credits_used: number;
  refunded: boolean;
  created_at: string;
  updated_at: string;
}

const ASPECTS = ["16:9", "9:16", "1:1"] as const;

function mapVideo(v: VideoRow) {
  return {
    id: v.id,
    prompt: v.prompt,
    aspectRatio: v.aspect_ratio,
    duration: v.duration,
    status: v.status,
    videoUrl: v.video_url,
    error: v.error,
    creditsUsed: v.credits_used,
    refunded: v.refunded,
    createdAt: v.created_at,
  };
}

/** Mark a job failed and give the credits back exactly once. */
async function failAndRefund(v: VideoRow, message: string): Promise<VideoRow> {
  const updated = await queryOne<VideoRow>(
    `UPDATE videos SET status = 'failed', error = $2, refunded = true, updated_at = now()
     WHERE id = $1 AND refunded = false RETURNING *`,
    [v.id, message.slice(0, 500)]
  );
  if (updated) {
    // Failed renders give back both the credits and the video allowance.
    await query(
      "UPDATE users SET credits = credits + $1, videos_used = GREATEST(videos_used - 1, 0) WHERE id = $2",
      [v.credits_used, v.user_id]
    );
    return updated;
  }
  return (await queryOne<VideoRow>("SELECT * FROM videos WHERE id = $1", [v.id])) ?? v;
}

/** Ask the provider for progress and persist any change. */
async function refresh(v: VideoRow): Promise<VideoRow> {
  const provider = providerById(v.provider);
  if (!provider) return v;

  // Completed ElevenLabs videos use signed URLs that expire. Renew when stale.
  if (v.status === "completed") {
    const stale =
      v.video_url_expires_at && new Date(v.video_url_expires_at).getTime() < Date.now() + 60_000;
    if (!stale) return v;
    try {
      const r = await provider.check(v);
      if (r.state === "completed" && r.videoUrl) {
        return (
          (await queryOne<VideoRow>(
            `UPDATE videos SET video_url = $2, video_url_expires_at = $3, updated_at = now()
             WHERE id = $1 RETURNING *`,
            [v.id, r.videoUrl, r.urlExpiresAt ?? null]
          )) ?? v
        );
      }
    } catch (err) {
      console.error("Video URL renew failed:", err instanceof Error ? err.message : err);
    }
    return v;
  }
  if (v.status === "failed" || !v.provider_request_id) return v;

  // Give up on jobs that have been stuck for over 20 minutes.
  if (Date.now() - new Date(v.created_at).getTime() > 20 * 60 * 1000) {
    return failAndRefund(v, "The video took too long to generate. Your credits were refunded.");
  }
  // Respect the provider's polling guidance no matter how often the UI asks.
  if (Date.now() - new Date(v.updated_at).getTime() < provider.minPollMs) return v;

  try {
    const r = await provider.check(v);
    if (r.state === "completed" && r.videoUrl) {
      return (
        (await queryOne<VideoRow>(
          `UPDATE videos SET status = 'completed', video_url = $2, video_url_expires_at = $3, updated_at = now()
           WHERE id = $1 RETURNING *`,
          [v.id, r.videoUrl, r.urlExpiresAt ?? null]
        )) ?? v
      );
    }
    if (r.state === "failed") {
      return failAndRefund(v, `${r.error ?? "The video could not be generated."} Credits refunded.`);
    }
    return (
      (await queryOne<VideoRow>(
        `UPDATE videos SET status = $2, updated_at = now() WHERE id = $1 RETURNING *`,
        [v.id, r.state === "processing" ? "processing" : "queued"]
      )) ?? v
    );
  } catch (err) {
    // Network or provider hiccup. Leave the job alone and try on the next poll.
    console.error("Video refresh error:", err instanceof Error ? err.message : err);
    return v;
  }
}

const promptSchema = z.object({
  idea: z.string().trim().min(5, "Describe your idea in a few words").max(1000),
  aspectRatio: z.enum(ASPECTS).default("16:9"),
});

// Free helper: turn a rough idea into a detailed video prompt with the LLM.
videoRouter.post("/prompt", requireAuth, async (req: AuthedRequest, res) => {
  const parsed = promptSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid input" });
  }
  try {
    const prompt = await writeVideoPrompt(parsed.data.idea, parsed.data.aspectRatio);
    return res.json({ prompt });
  } catch (err) {
    console.error("Video prompt failed:", err);
    return res.status(502).json({ error: "Could not write a prompt. Please try again." });
  }
});

const createSchema = z.object({
  prompt: z.string().trim().min(10, "Write at least 10 characters").max(1500),
  aspectRatio: z.string(),
  duration: z.number().int(),
});

videoRouter.post("/", requireAuth, async (req: AuthedRequest, res) => {
  const provider = activeProvider();
  if (!isVideoConfigured() || !provider) {
    return res
      .status(503)
      .json({ error: "AI video generation is not enabled on this server yet." });
  }
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid input" });
  }
  const { prompt, aspectRatio, duration } = parsed.data;
  if (!provider.aspectRatios.includes(aspectRatio)) {
    return res
      .status(400)
      .json({ error: `Choose one of these formats: ${provider.aspectRatios.join(", ")}.` });
  }
  if (!provider.durations.includes(duration)) {
    return res
      .status(400)
      .json({ error: `Choose one of these lengths: ${provider.durations.join(", ")} seconds.` });
  }
  const cost = videoCost(duration);
  const userId = req.user!.id;

  // Site-wide safety cap so a burst of signups cannot drain provider credits.
  const today = await queryOne<{ n: string }>(
    `SELECT count(*)::text AS n FROM videos WHERE created_at > now() - interval '24 hours' AND refunded = false`
  );
  if (Number(today?.n ?? 0) >= config.videoDailyLimit) {
    return res.status(503).json({
      error: "The video generator is at capacity for today. Please try again tomorrow.",
    });
  }

  // Limit to 2 videos in flight per user.
  const inflight = await queryOne<{ n: string }>(
    `SELECT count(*)::text AS n FROM videos WHERE user_id = $1 AND status IN ('queued','processing')`,
    [userId]
  );
  if (Number(inflight?.n ?? 0) >= 2) {
    return res.status(429).json({ error: "You already have 2 videos rendering. Please wait." });
  }

  const limit = PLANS[req.user!.plan]?.videoLimit ?? PLANS.free.videoLimit;
  if (limit !== null && req.user!.videos_used >= limit) {
    return res.status(403).json({
      error:
        limit === 1
          ? "The Free plan includes 1 AI video and you have already used it. More videos come with paid plans."
          : `Your plan includes ${limit} AI videos and you have used them all.`,
    });
  }

  // Reserve credits and the video allowance in one atomic statement, so
  // parallel requests can never exceed the plan limit.
  const charged = await queryOne<UserRow>(
    `UPDATE users SET credits = credits - $1, videos_used = videos_used + 1
     WHERE id = $2 AND credits >= $1 AND ($3::int IS NULL OR videos_used < $3::int)
     RETURNING *`,
    [cost, userId, limit]
  );
  if (!charged) {
    const fresh = await queryOne<UserRow>("SELECT * FROM users WHERE id = $1", [userId]);
    if (fresh && limit !== null && fresh.videos_used >= limit) {
      return res.status(403).json({
        error: "The Free plan includes 1 AI video and you have already used it.",
      });
    }
    return res.status(402).json({
      error: `A ${duration} second video needs ${cost} credits. You have ${fresh?.credits ?? req.user!.credits}.`,
    });
  }

  let row = await queryOne<VideoRow>(
    `INSERT INTO videos (user_id, prompt, aspect_ratio, duration, model, provider, credits_used)
     VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
    [userId, prompt, aspectRatio, duration, provider.model, provider.id, cost]
  );

  try {
    const job = await provider.submit({ prompt, aspectRatio, duration });
    row = await queryOne<VideoRow>(
      `UPDATE videos SET provider_request_id = $2, status_url = $3, response_url = $4, updated_at = now()
       WHERE id = $1 RETURNING *`,
      [row!.id, job.requestId, job.statusUrl ?? null, job.responseUrl ?? null]
    );
  } catch (err) {
    console.error("Video submit failed:", err);
    row = await failAndRefund(row!, err instanceof Error ? err.message : "Submit failed");
    const user = await queryOne<UserRow>("SELECT * FROM users WHERE id = $1", [userId]);
    return res.status(502).json({
      error: "The video provider rejected the request. Your credits were refunded.",
      video: mapVideo(row),
      user: user ? toPublicUser(user) : undefined,
    });
  }

  return res.status(202).json({ video: mapVideo(row!), user: toPublicUser(charged) });
});

videoRouter.get("/", requireAuth, async (req: AuthedRequest, res) => {
  const rows = await query<VideoRow>(
    "SELECT * FROM videos WHERE user_id = $1 ORDER BY created_at DESC LIMIT 30",
    [req.user!.id]
  );
  // Renew any expired signed URLs so every finished video can still play.
  const fresh = await Promise.all(rows.map((r) => (r.status === "completed" ? refresh(r) : r)));
  return res.json({ videos: fresh.map(mapVideo) });
});

videoRouter.get("/:id", requireAuth, async (req: AuthedRequest, res) => {
  const row = await queryOne<VideoRow>("SELECT * FROM videos WHERE id = $1 AND user_id = $2", [
    req.params.id,
    req.user!.id,
  ]);
  if (!row) return res.status(404).json({ error: "Video not found" });
  const fresh = await refresh(row);
  const user = await queryOne<UserRow>("SELECT * FROM users WHERE id = $1", [req.user!.id]);
  return res.json({ video: mapVideo(fresh), user: user ? toPublicUser(user) : undefined });
});

videoRouter.delete("/:id", requireAuth, async (req: AuthedRequest, res) => {
  const row = await queryOne<{ id: string }>(
    `DELETE FROM videos WHERE id = $1 AND user_id = $2 AND status IN ('completed','failed') RETURNING id`,
    [req.params.id, req.user!.id]
  );
  if (!row) return res.status(404).json({ error: "Video not found or still rendering" });
  return res.json({ ok: true });
});
