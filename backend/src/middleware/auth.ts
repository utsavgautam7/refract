import type { NextFunction, Request, Response } from "express";
import { queryOne } from "../db.js";
import { verifyToken } from "../services/auth.js";
import { PLANS, type UserRow } from "../types.js";

export interface AuthedRequest extends Request {
  user?: UserRow;
}

export async function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Missing or invalid authorization header" });
    }

    const payload = verifyToken(header.slice("Bearer ".length));
    if (!payload) {
      return res.status(401).json({ error: "Invalid or expired token" });
    }

    let user = await queryOne<UserRow>("SELECT * FROM users WHERE id = $1", [payload.sub]);
    if (!user) {
      return res.status(401).json({ error: "User no longer exists" });
    }

    // Refill credits to the plan allowance once every 30 days. Never lowers a
    // balance, and the conditional WHERE makes concurrent requests safe.
    const allowance = PLANS[user.plan]?.monthlyCredits ?? PLANS.free.monthlyCredits;
    const refilled = await queryOne<UserRow>(
      `UPDATE users
         SET credits = GREATEST(credits, $2), credits_reset_at = now()
       WHERE id = $1 AND credits_reset_at < now() - interval '30 days'
       RETURNING *`,
      [user.id, allowance]
    );
    if (refilled) user = refilled;

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}
