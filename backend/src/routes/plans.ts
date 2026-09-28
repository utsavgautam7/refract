import { Router } from "express";
import { z } from "zod";
import { queryOne } from "../db.js";
import { requireAuth, type AuthedRequest } from "../middleware/auth.js";
import { toPublicUser } from "../services/auth.js";
import { PLANS, type Plan, type UserRow } from "../types.js";

export const plansRouter = Router();

plansRouter.get("/", (_req, res) => {
  res.json({ plans: Object.values(PLANS) });
});

const upgradeSchema = z.object({
  plan: z.enum(["free", "pro", "business"]),
});

// Paid plans are "coming soon". Only plans marked available can be selected,
// which also stops anyone from granting themselves paid credits via the API.
plansRouter.post("/upgrade", requireAuth, async (req: AuthedRequest, res) => {
  const parsed = upgradeSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid plan" });
  }
  const plan = parsed.data.plan as Plan;
  const tier = PLANS[plan];

  if (!tier.available) {
    return res.status(403).json({ error: `${tier.name} is coming soon and cannot be selected yet.` });
  }
  if (req.user!.plan === plan) {
    return res.json({ user: toPublicUser(req.user!) });
  }

  // Switching to an available plan keeps the existing balance if it is higher.
  const updated = await queryOne<UserRow>(
    "UPDATE users SET plan = $1, credits = GREATEST(credits, $2) WHERE id = $3 RETURNING *",
    [plan, tier.monthlyCredits, req.user!.id]
  );

  res.json({ user: toPublicUser(updated!) });
});
