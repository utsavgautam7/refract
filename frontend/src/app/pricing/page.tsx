import type { Metadata } from "next";
import Link from "next/link";
import { PageHero, PageShell } from "@/components/PageShell";
import { PricingCards } from "@/components/PricingCards";

export const metadata: Metadata = {
  title: "Pricing | Refract",
  description: "Start free with every tool included. Paid plans with higher limits are coming soon.",
};

const usage = [
  { action: "One text generation (any of the 13 tools)", cost: "1 credit" },
  { action: "Three variations of the same request", cost: "3 credits" },
  { action: "AI video prompt writer", cost: "Free" },
  { action: "4 second AI video with sound", cost: "8 credits" },
  { action: "6 second AI video with sound", cost: "12 credits" },
  { action: "8 second AI video with sound", cost: "16 credits" },
  { action: "AI videos on the Free plan", cost: "1 per account" },
  { action: "Failed video render", cost: "Credits and video refunded" },
];

export default function PricingPage() {
  return (
    <PageShell>
      <PageHero
        eyebrow="Pricing"
        title="Simple pricing. Start free."
        lead="The Free plan includes every writing tool and the AI video generator. Paid plans with higher limits are coming soon."
      />
      <section className="pb-20">
        <div className="container-page">
          <PricingCards />
          <p className="mt-6 text-center text-sm text-ink-400">
            Paid plans are not on sale yet. Want to hear when they launch?{" "}
            <Link href="/contact" className="font-semibold text-purple-700 hover:text-purple-800">
              Let us know
            </Link>
            .
          </p>
        </div>
      </section>

      <section className="pb-28">
        <div className="container-page">
          <div className="card mx-auto max-w-3xl overflow-hidden">
            <div className="border-b border-ink-100 px-8 py-6">
              <h2 className="text-lg font-bold text-ink-900">How credits are used</h2>
              <p className="mt-1 text-sm text-ink-500">
                Credits refill to your plan allowance every 30 days. Unused credits above the
                allowance are never taken away.
              </p>
            </div>
            <dl className="divide-y divide-ink-100">
              {usage.map((u) => (
                <div key={u.action} className="flex items-center justify-between gap-4 px-8 py-4 text-sm">
                  <dt className="text-ink-600">{u.action}</dt>
                  <dd className="font-semibold text-ink-900">{u.cost}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
