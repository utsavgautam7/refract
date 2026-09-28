"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import type { PlanTier } from "@/lib/types";

// Mirrors backend PLANS so the section renders even before the API responds.
const FALLBACK: PlanTier[] = [
  {
    id: "free",
    name: "Free",
    price: 0,
    monthlyCredits: 20,
    available: true,
    videoLimit: 1,
    tagline: "Everything you need to start publishing.",
    features: [
      "20 credits, refilled every 30 days",
      "All 13 writing tools",
      "1 free AI video",
      "Up to 3 variations per request",
      "Full history with search and favorites",
      "Email or Google sign in",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    price: 19,
    monthlyCredits: 500,
    available: false,
    videoLimit: null,
    tagline: "For creators publishing every day.",
    features: [
      "500 credits every 30 days",
      "Everything in Free",
      "More AI videos, limited only by credits",
      "Saved brand voice presets",
      "Priority email support",
    ],
  },
  {
    id: "business",
    name: "Business",
    price: 49,
    monthlyCredits: 2000,
    available: false,
    videoLimit: null,
    tagline: "For teams and agencies.",
    features: [
      "2,000 credits every 30 days",
      "Everything in Pro",
      "Team workspace and seats",
      "Shared brand voices",
      "Dedicated support",
    ],
  },
];

function Check({ muted }: { muted?: boolean }) {
  return (
    <svg
      viewBox="0 0 20 20"
      className={`mt-0.5 h-4 w-4 flex-none ${muted ? "text-ink-300" : "text-purple-600"}`}
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M4 10.5 8 14.5 16 5.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function PricingCards() {
  const { user } = useAuth();
  const [plans, setPlans] = useState<PlanTier[]>(FALLBACK);

  useEffect(() => {
    api
      .plans()
      .then((res) => res.plans?.length && setPlans(res.plans))
      .catch(() => {});
  }, []);

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      {plans.map((plan) => {
        const current = user?.plan === plan.id;
        return (
          <div
            key={plan.id}
            className={`relative flex flex-col rounded-3xl border p-8 transition-all duration-300 ${
              plan.available
                ? "border-purple-300 bg-white shadow-lift ring-4 ring-purple-100"
                : "border-ink-200/80 bg-white/60"
            }`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-ink-900">{plan.name}</h3>
              {plan.available ? (
                <span className="rounded-full bg-purple-600 px-3 py-1 text-xs font-semibold text-white">
                  Available now
                </span>
              ) : (
                <span className="rounded-full border border-ink-200 bg-ink-50 px-3 py-1 text-xs font-semibold text-ink-500">
                  Coming soon
                </span>
              )}
            </div>
            <p className="mt-2 text-sm text-ink-500">{plan.tagline}</p>

            <div className="mt-6 flex items-baseline gap-1.5">
              <span
                className={`text-5xl font-extrabold tracking-tight ${
                  plan.available ? "text-ink-900" : "text-ink-400"
                }`}
              >
                ${plan.price}
              </span>
              <span className="text-sm text-ink-400">per month</span>
            </div>

            <ul className="mt-8 flex-1 space-y-3">
              {plan.features.map((f) => (
                <li
                  key={f}
                  className={`flex items-start gap-3 text-sm ${
                    plan.available ? "text-ink-700" : "text-ink-400"
                  }`}
                >
                  <Check muted={!plan.available} />
                  {f}
                </li>
              ))}
            </ul>

            <div className="mt-8">
              {plan.available ? (
                user ? (
                  <Link href="/dashboard" className="btn-primary w-full py-3">
                    {current ? "Your current plan, open dashboard" : "Open dashboard"}
                  </Link>
                ) : (
                  <Link href="/register" className="btn-primary w-full py-3">
                    Start free
                  </Link>
                )
              ) : (
                <button
                  type="button"
                  disabled
                  aria-disabled="true"
                  className="btn-secondary w-full py-3"
                  title="Paid plans are not available yet"
                >
                  Coming soon
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
