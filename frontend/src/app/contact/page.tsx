import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/ContactForm";
import { PageHero, PageShell } from "@/components/PageShell";

export const metadata: Metadata = {
  title: "Contact | SecurAI",
  description: "Questions, feedback, or a security report. Send us a message.",
};

const notes = [
  {
    title: "Email us directly",
    body: "For questions, support, or partnership inquiries.",
    link: { href: "mailto:info@secur-ai.tech", label: "info@secur-ai.tech" },
  },
  {
    title: "Account help",
    body: "Include the email you signed up with so we can find your account quickly.",
  },
  {
    title: "Security reports",
    body: "Choose the Security report topic. Our disclosure process is described on the security page.",
    link: { href: "/security", label: "Read the security policy" },
  },
  {
    title: "Paid plans",
    body: "Pro and Business are coming soon. Send a note and we will tell you when they launch.",
    link: { href: "/pricing", label: "See pricing" },
  },
];

export default function ContactPage() {
  return (
    <PageShell>
      <PageHero
        eyebrow="Contact"
        title="Talk to us."
        lead="Questions, feedback, feature ideas, or a bug. Send a message and we will reply by email."
      />
      <section className="pb-28">
        <div className="container-page grid gap-8 lg:grid-cols-[1.4fr_1fr]">
          <ContactForm />
          <div className="space-y-4">
            {notes.map((n) => (
              <div key={n.title} className="card p-6">
                <h2 className="font-bold text-ink-900">{n.title}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-500">{n.body}</p>
                {n.link && (
                  <Link
                    href={n.link.href}
                    className="mt-3 inline-block text-sm font-semibold text-purple-700 hover:text-purple-800"
                  >
                    {n.link.label}
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </PageShell>
  );
}
