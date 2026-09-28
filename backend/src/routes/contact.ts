import { Router } from "express";
import { z } from "zod";
import { queryOne } from "../db.js";

export const contactRouter = Router();

export const CONTACT_TOPICS = ["general", "support", "billing", "security", "partnership"] as const;

const contactSchema = z.object({
  name: z.string().trim().min(1, "Please enter your name").max(100),
  email: z.string().trim().email("Please enter a valid email").max(200),
  topic: z.enum(CONTACT_TOPICS),
  message: z
    .string()
    .trim()
    .min(10, "Please write at least 10 characters")
    .max(5000, "Message is too long"),
  // Honeypot field. Real users never fill it in.
  website: z.string().max(500).optional(),
});

// Simple in-memory limiter: 5 messages per IP per hour. Good enough for a
// single instance; swap for Redis if you scale horizontally.
const WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  return false;
}

contactRouter.post("/", async (req, res) => {
  const parsed = contactSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid input" });
  }

  // Bots fill the hidden field. Pretend it worked and store nothing.
  if (parsed.data.website) {
    return res.status(201).json({ ok: true });
  }

  const ip = req.ip || "unknown";
  if (rateLimited(ip)) {
    return res.status(429).json({ error: "Too many messages. Please try again later." });
  }

  const { name, email, topic, message } = parsed.data;
  const row = await queryOne<{ id: string }>(
    `INSERT INTO contact_messages (name, email, topic, message, ip)
     VALUES ($1, $2, $3, $4, $5) RETURNING id`,
    [name, email.toLowerCase(), topic, message, ip]
  );

  return res.status(201).json({ ok: true, id: row?.id });
});
