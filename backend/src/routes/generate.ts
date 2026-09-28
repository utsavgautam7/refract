import { Router } from "express";
import { z } from "zod";
import { query, queryOne } from "../db.js";
import { requireAuth, type AuthedRequest } from "../middleware/auth.js";
import { generateContent, generateVariations } from "../services/groq.js";
import { toPublicUser } from "../services/auth.js";
import {
  CHANNELS,
  TONES,
  type Channel,
  type GenerationRow,
  type Tone,
  type UserRow,
} from "../types.js";

export const generateRouter = Router();

const generateSchema = z.object({
  source: z.string().min(10, "Provide at least 10 characters of source material").max(8000),
  channel: z.enum(CHANNELS),
  tone: z.enum(TONES),
  variations: z.number().int().min(1).max(3).optional(),
});

function mapGeneration(r: GenerationRow) {
  return {
    id: r.id,
    channel: r.channel,
    tone: r.tone,
    source: r.source,
    output: r.output,
    creditsUsed: r.credits_used,
    favorite: r.favorite,
    createdAt: r.created_at,
  };
}

generateRouter.post("/", requireAuth, async (req: AuthedRequest, res) => {
  const parsed = generateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid input" });
  }

  const user = req.user!;
  const { source, channel, tone } = parsed.data;
  const count = parsed.data.variations ?? 1;

  if (user.credits < count) {
    return res.status(402).json({
      error:
        count > 1
          ? `You need ${count} credits for ${count} variations. Upgrade your plan to continue.`
          : "You are out of credits. Upgrade your plan to continue.",
    });
  }

  // Generate first so we never charge for a failed request.
  let outputs: string[];
  try {
    outputs =
      count > 1
        ? await generateVariations({ source, channel: channel as Channel, tone: tone as Tone }, count)
        : [await generateContent({ source, channel: channel as Channel, tone: tone as Tone })];
  } catch (err) {
    console.error("Generation failed:", err);
    return res.status(502).json({ error: "Content generation failed. Please try again." });
  }

  // Atomically deduct credits only if the user still has enough.
  const updated = await queryOne<UserRow>(
    `UPDATE users SET credits = credits - $1
     WHERE id = $2 AND credits >= $1
     RETURNING *`,
    [count, user.id]
  );
  if (!updated) {
    return res
      .status(402)
      .json({ error: "You are out of credits. Upgrade your plan to continue." });
  }

  // Persist each variation as its own generation record.
  const saved: GenerationRow[] = [];
  for (const output of outputs) {
    const gen = await queryOne<GenerationRow>(
      `INSERT INTO generations (user_id, channel, tone, source, output, credits_used)
       VALUES ($1, $2, $3, $4, $5, 1)
       RETURNING *`,
      [user.id, channel, tone, source, output]
    );
    if (gen) saved.push(gen);
  }

  return res.json({
    generations: saved.map(mapGeneration),
    // Back-compat: expose the first result as `generation` too.
    generation: saved[0] ? mapGeneration(saved[0]) : null,
    user: toPublicUser(updated),
  });
});

generateRouter.get("/history", requireAuth, async (req: AuthedRequest, res) => {
  const favoritesOnly = req.query.favorites === "true";
  const rows = await query<GenerationRow>(
    `SELECT * FROM generations
     WHERE user_id = $1 ${favoritesOnly ? "AND favorite = true" : ""}
     ORDER BY created_at DESC LIMIT 100`,
    [req.user!.id]
  );
  return res.json({ history: rows.map(mapGeneration) });
});

const favoriteSchema = z.object({ favorite: z.boolean() });

generateRouter.patch("/:id/favorite", requireAuth, async (req: AuthedRequest, res) => {
  const parsed = favoriteSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid input" });
  }
  const row = await queryOne<GenerationRow>(
    `UPDATE generations SET favorite = $1
     WHERE id = $2 AND user_id = $3 RETURNING *`,
    [parsed.data.favorite, req.params.id, req.user!.id]
  );
  if (!row) return res.status(404).json({ error: "Generation not found" });
  return res.json({ generation: mapGeneration(row) });
});

generateRouter.delete("/:id", requireAuth, async (req: AuthedRequest, res) => {
  const row = await queryOne<GenerationRow>(
    "DELETE FROM generations WHERE id = $1 AND user_id = $2 RETURNING id",
    [req.params.id, req.user!.id]
  );
  if (!row) return res.status(404).json({ error: "Generation not found" });
  return res.json({ ok: true });
});
