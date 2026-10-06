import "express-async-errors";
import cors from "cors";
import express from "express";
import {
  config,
  isDatabaseConfigured,
  isGoogleConfigured,
  isGroqConfigured,
  isVideoConfigured,
} from "./config.js";
import { initDb } from "./db.js";
import { authRouter } from "./routes/auth.js";
import { generateRouter } from "./routes/generate.js";
import { plansRouter } from "./routes/plans.js";
import { contactRouter } from "./routes/contact.js";
import { videoRouter } from "./routes/video.js";
import { activeProvider, videoCost } from "./services/video.js";
import { CHANNEL_LABELS, CHANNEL_META, CHANNELS, TONE_META, TONES } from "./types.js";

const app = express();

// Behind Render/Vercel proxies, trust the first hop so req.ip is the client IP.
app.set("trust proxy", 1);
app.disable("x-powered-by");

app.use(cors({ origin: config.clientOrigin.split(","), credentials: true }));
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    groqConfigured: isGroqConfigured(),
    databaseConfigured: isDatabaseConfigured(),
    googleConfigured: isGoogleConfigured(),
    videoConfigured: isVideoConfigured(),
    model: config.groqModel,
  });
});

// Static metadata for the frontend (channels, tones, auth options).
app.get("/api/meta", (_req, res) => {
  res.json({
    channels: CHANNELS.map((id) => ({ id, label: CHANNEL_LABELS[id], ...CHANNEL_META[id] })),
    tones: TONES.map((id) => ({ id, ...TONE_META[id] })),
    googleClientId: config.googleClientId || null,
    video: (() => {
      const p = activeProvider();
      return {
        enabled: isVideoConfigured() && Boolean(p),
        creditCost: config.videoCreditCost,
        provider: p?.label ?? null,
        durations: p?.durations ?? [4, 6, 8],
        aspectRatios: p?.aspectRatios ?? ["9:16", "16:9"],
        costs: Object.fromEntries((p?.durations ?? [4, 6, 8]).map((d) => [d, videoCost(d)])),
      };
    })(),
  });
});

app.use("/api/auth", authRouter);
app.use("/api/generate", generateRouter);
app.use("/api/plans", plansRouter);
app.use("/api/contact", contactRouter);
app.use("/api/video", videoRouter);

app.use((_req, res) => res.status(404).json({ error: "Not found" }));

// Last-resort error handler so async failures return JSON instead of crashing.
app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ error: "Something went wrong. Please try again." });
});

async function start() {
  if (isDatabaseConfigured()) {
    try {
      await initDb();
      console.log("Database schema ready (Neon Postgres).");
    } catch (err) {
      console.error("Failed to initialize database:", err);
    }
  } else {
    console.warn("DATABASE_URL not set. API will error on DB operations until configured.");
  }

  app.listen(config.port, () => {
    console.log(`SecurAI API running on http://localhost:${config.port}`);
    console.log(`Groq configured: ${isGroqConfigured() ? "yes" : "no (demo mode)"}`);
    console.log(`Neon DB configured: ${isDatabaseConfigured() ? "yes" : "no"}`);
    console.log(`Google login configured: ${isGoogleConfigured() ? "yes" : "no"}`);
    console.log(`AI video: ${activeProvider()?.label ?? "not configured (set ELEVENLABS_API_KEY or FAL_KEY)"}`);
  });
}

start();
