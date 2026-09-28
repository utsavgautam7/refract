import { Router } from "express";
import { z } from "zod";
import { queryOne } from "../db.js";
import {
  hashPassword,
  signToken,
  toPublicUser,
  verifyPassword,
} from "../services/auth.js";
import { PLANS, type UserRow } from "../types.js";
import { requireAuth, type AuthedRequest } from "../middleware/auth.js";
import { verifyGoogleToken } from "../services/google.js";

export const authRouter = Router();

const registerSchema = z.object({
  name: z.string().min(1).max(80),
  email: z.string().email(),
  password: z.string().min(6).max(200),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

authRouter.post("/register", async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid input" });
  }
  const { name, email, password } = parsed.data;

  const existing = await queryOne<{ id: string }>(
    "SELECT id FROM users WHERE email = $1",
    [email.toLowerCase()]
  );
  if (existing) {
    return res.status(409).json({ error: "An account with this email already exists" });
  }

  const user = await queryOne<UserRow>(
    `INSERT INTO users (email, name, password_hash, plan, credits)
     VALUES ($1, $2, $3, 'free', $4)
     RETURNING *`,
    [email.toLowerCase(), name, hashPassword(password), PLANS.free.monthlyCredits]
  );

  const token = signToken(user!.id);
  return res.status(201).json({ token, user: toPublicUser(user!) });
});

authRouter.post("/login", async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid input" });
  }
  const { email, password } = parsed.data;

  const user = await queryOne<UserRow>("SELECT * FROM users WHERE email = $1", [
    email.toLowerCase(),
  ]);

  if (!user || !user.password_hash || !verifyPassword(password, user.password_hash)) {
    return res.status(401).json({ error: "Invalid email or password" });
  }

  const token = signToken(user.id);
  return res.json({ token, user: toPublicUser(user) });
});

authRouter.get("/me", requireAuth, (req: AuthedRequest, res) => {
  return res.json({ user: toPublicUser(req.user!) });
});

const googleSchema = z.object({
  credential: z.string().min(10),
});

// Login or register with a Google ID token (from Google Identity Services).
authRouter.post("/google", async (req, res) => {
  const parsed = googleSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Missing Google credential" });
  }

  let profile;
  try {
    profile = await verifyGoogleToken(parsed.data.credential);
  } catch (err) {
    return res
      .status(401)
      .json({ error: err instanceof Error ? err.message : "Google verification failed" });
  }

  if (!profile.emailVerified) {
    return res.status(401).json({ error: "Your Google email is not verified." });
  }

  // 1) Match by google_id, 2) else by email (link account), 3) else create.
  let user = await queryOne<UserRow>("SELECT * FROM users WHERE google_id = $1", [
    profile.googleId,
  ]);

  if (!user) {
    const byEmail = await queryOne<UserRow>("SELECT * FROM users WHERE email = $1", [
      profile.email,
    ]);
    if (byEmail) {
      user = await queryOne<UserRow>(
        `UPDATE users SET google_id = $1, avatar_url = COALESCE(avatar_url, $2)
         WHERE id = $3 RETURNING *`,
        [profile.googleId, profile.picture, byEmail.id]
      );
    } else {
      user = await queryOne<UserRow>(
        `INSERT INTO users (email, name, google_id, avatar_url, plan, credits)
         VALUES ($1, $2, $3, $4, 'free', $5)
         RETURNING *`,
        [profile.email, profile.name, profile.googleId, profile.picture, PLANS.free.monthlyCredits]
      );
    }
  }

  const token = signToken(user!.id);
  return res.json({ token, user: toPublicUser(user!) });
});
