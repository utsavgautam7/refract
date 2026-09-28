import dotenv from "dotenv";

dotenv.config();

// Support a single key (GROQ_API_KEY) or a comma-separated pool (GROQ_API_KEYS).
function parseGroqKeys(): string[] {
  const multi = (process.env.GROQ_API_KEYS || "")
    .split(",")
    .map((k) => k.trim())
    .filter(Boolean);
  const single = (process.env.GROQ_API_KEY || "").trim();
  const all = [...multi];
  if (single) all.push(single);
  // De-duplicate.
  return Array.from(new Set(all));
}

const groqApiKeys = parseGroqKeys();

export const config = {
  port: Number(process.env.PORT) || 4000,
  nodeEnv: process.env.NODE_ENV || "development",
  clientOrigin: process.env.CLIENT_ORIGIN || "http://localhost:3000",
  jwtSecret: process.env.JWT_SECRET || "dev-insecure-secret-change-me",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  groqApiKeys,
  groqModel: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
  databaseUrl: process.env.DATABASE_URL || "",
  googleClientId: process.env.GOOGLE_CLIENT_ID || "",
  // AI video generation via fal.ai (https://fal.ai/dashboard/keys).
  falKey: process.env.FAL_KEY || "",
  falVideoModel: process.env.FAL_VIDEO_MODEL || "fal-ai/wan-25-preview/text-to-video",
  videoCreditCost: Number(process.env.VIDEO_CREDIT_COST) || 10,
  // AI video via ElevenLabs Image & Video API (preferred when set).
  elevenlabsApiKey: (process.env.ELEVENLABS_API_KEY || "").trim().replace(/^["']|["']$/g, ""),
  elevenlabsVideoModel: process.env.ELEVENLABS_VIDEO_MODEL || "veo-3.1-fast-generate-001",
  // Site-wide cap on videos started per 24 hours, protects your provider credits.
  videoDailyLimit: Number(process.env.VIDEO_DAILY_LIMIT) || 50,
};

export const isGroqConfigured = () => config.groqApiKeys.length > 0;
export const isDatabaseConfigured = () => Boolean(config.databaseUrl);
export const isGoogleConfigured = () => Boolean(config.googleClientId);
export const isVideoConfigured = () => Boolean(config.elevenlabsApiKey || config.falKey);
