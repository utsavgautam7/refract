import { neon, neonConfig } from "@neondatabase/serverless";
import { config, isDatabaseConfigured } from "./config.js";

// Allow the driver to work in Node without a global fetch override.
neonConfig.fetchConnectionCache = true;

if (!isDatabaseConfigured()) {
  console.warn(
    "[db] DATABASE_URL is not set. Add your Neon connection string to backend/.env before running."
  );
}

// neon() returns a tagged-template / callable SQL function.
// We use the .query() style for parameterized queries with $1, $2, ... placeholders.
const sql = neon(config.databaseUrl || "postgresql://placeholder");

/**
 * Run a parameterized query. Returns the result rows.
 * Uses Postgres positional placeholders: $1, $2, ...
 */
export async function query<T = Record<string, unknown>>(
  text: string,
  params: unknown[] = []
): Promise<T[]> {
  // The serverless driver's callable form runs a parameterized query and
  // returns the result rows directly (default: arrayMode=false, fullResults=false).
  const rows = (await sql(text, params as any[])) as T[];
  return rows;
}

/** Fetch a single row (or undefined). */
export async function queryOne<T = Record<string, unknown>>(
  text: string,
  params: unknown[] = []
): Promise<T | undefined> {
  const rows = await query<T>(text, params);
  return rows[0];
}

/** Create tables if they do not exist. Called once on server startup. */
export async function initDb(): Promise<void> {
  if (!isDatabaseConfigured()) {
    throw new Error(
      "DATABASE_URL is not configured. Set it in backend/.env (Neon connection string)."
    );
  }

  await query(`
    CREATE TABLE IF NOT EXISTS users (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      email TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      password_hash TEXT,
      google_id TEXT UNIQUE,
      avatar_url TEXT,
      plan TEXT NOT NULL DEFAULT 'free',
      credits INTEGER NOT NULL DEFAULT 20,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);

  // Add OAuth columns if upgrading an existing table.
  await query(`ALTER TABLE users ALTER COLUMN password_hash DROP NOT NULL;`).catch(() => {});
  await query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS google_id TEXT UNIQUE;`);
  await query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_url TEXT;`);

  await query(`
    CREATE TABLE IF NOT EXISTS generations (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      channel TEXT NOT NULL,
      tone TEXT NOT NULL,
      source TEXT NOT NULL,
      output TEXT NOT NULL,
      credits_used INTEGER NOT NULL DEFAULT 1,
      favorite BOOLEAN NOT NULL DEFAULT false,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);

  // Add favorite column if upgrading an existing table.
  await query(`ALTER TABLE generations ADD COLUMN IF NOT EXISTS favorite BOOLEAN NOT NULL DEFAULT false;`);

  await query(`
    CREATE INDEX IF NOT EXISTS idx_generations_user
    ON generations(user_id, created_at DESC);
  `);

  // Credits refill every 30 days per plan.
  await query(
    `ALTER TABLE users ADD COLUMN IF NOT EXISTS credits_reset_at TIMESTAMPTZ NOT NULL DEFAULT now();`
  );

  await query(`
    CREATE TABLE IF NOT EXISTS contact_messages (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      topic TEXT NOT NULL,
      message TEXT NOT NULL,
      ip TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS videos (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      prompt TEXT NOT NULL,
      aspect_ratio TEXT NOT NULL,
      duration INTEGER NOT NULL,
      model TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'queued',
      provider_request_id TEXT,
      status_url TEXT,
      response_url TEXT,
      video_url TEXT,
      error TEXT,
      credits_used INTEGER NOT NULL,
      refunded BOOLEAN NOT NULL DEFAULT false,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);

  await query(`CREATE INDEX IF NOT EXISTS idx_videos_user ON videos(user_id, created_at DESC);`);
  await query(`ALTER TABLE videos ADD COLUMN IF NOT EXISTS provider TEXT NOT NULL DEFAULT 'fal';`);
  await query(`ALTER TABLE videos ADD COLUMN IF NOT EXISTS video_url_expires_at TIMESTAMPTZ;`);

  // Lifetime count of AI videos started, used to enforce per-plan limits.
  // Counting on the user row (not by listing videos) means deleting a video
  // never gives the allowance back.
  await query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS videos_used INTEGER NOT NULL DEFAULT 0;`);
  // Backfill for accounts that rendered videos before this column existed.
  await query(`
    UPDATE users u SET videos_used = sub.n
    FROM (SELECT user_id, count(*)::int AS n FROM videos WHERE refunded = false GROUP BY user_id) sub
    WHERE u.id = sub.user_id AND u.videos_used < sub.n
  `);
}
