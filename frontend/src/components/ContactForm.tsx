"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

const TOPICS = [
  { id: "general", label: "General question" },
  { id: "support", label: "Help with my account" },
  { id: "billing", label: "Plans and pricing" },
  { id: "security", label: "Security report" },
  { id: "partnership", label: "Partnership" },
];

export function ContactForm() {
  const { user } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("general");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setStatus("sending");
    try {
      await api.contact({
        name: name || user?.name || "",
        email: email || user?.email || "",
        topic,
        message,
        website,
      });
      setStatus("sent");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send your message");
      setStatus("idle");
    }
  };

  if (status === "sent") {
    return (
      <div className="card p-10 text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-purple-50">
          <svg viewBox="0 0 20 20" className="h-6 w-6 text-purple-600" fill="none" aria-hidden="true">
            <path d="M5 10.5 8.5 14 15 6.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <h2 className="mt-5 text-xl font-bold text-ink-900">Message sent</h2>
        <p className="mt-2 text-sm text-ink-500">
          Thanks for reaching out. We read every message and reply by email.
        </p>
        <button
          onClick={() => {
            setMessage("");
            setStatus("idle");
          }}
          className="btn-secondary mt-6"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="card space-y-5 p-8 sm:p-10">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="c-name" className="label">
            Name
          </label>
          <input
            id="c-name"
            className="input"
            value={name}
            placeholder={user?.name ?? "Your name"}
            onChange={(e) => setName(e.target.value)}
            required={!user}
            maxLength={100}
          />
        </div>
        <div>
          <label htmlFor="c-email" className="label">
            Email
          </label>
          <input
            id="c-email"
            type="email"
            className="input"
            value={email}
            placeholder={user?.email ?? "you@example.com"}
            onChange={(e) => setEmail(e.target.value)}
            required={!user}
            maxLength={200}
          />
        </div>
      </div>
      <div>
        <label htmlFor="c-topic" className="label">
          Topic
        </label>
        <select id="c-topic" className="input" value={topic} onChange={(e) => setTopic(e.target.value)}>
          {TOPICS.map((t) => (
            <option key={t.id} value={t.id}>
              {t.label}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="c-message" className="label">
          Message
        </label>
        <textarea
          id="c-message"
          className="input min-h-[160px] resize-y"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="How can we help?"
          required
          minLength={10}
          maxLength={5000}
        />
      </div>
      {/* Honeypot, hidden from people and screen readers. */}
      <div className="hidden" aria-hidden="true">
        <label>
          Website
          <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
        </label>
      </div>
      {error && (
        <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}
      <button type="submit" disabled={status === "sending"} className="btn-primary w-full py-3.5">
        {status === "sending" ? "Sending" : "Send message"}
      </button>
    </form>
  );
}
