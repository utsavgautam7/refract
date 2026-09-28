import Groq from "groq-sdk";
import type { ChatCompletionCreateParamsNonStreaming } from "groq-sdk/resources/chat/completions";
import { config, isGroqConfigured } from "../config.js";
import { CHANNEL_LABELS, LONG_FORM_CHANNELS, type Channel, type Tone } from "../types.js";
import { SYSTEM_PROMPT, buildUserPrompt } from "./prompts.js";

// Build one client per key in the pool. Rotate round-robin and fail over on
// rate-limit / auth errors so a single exhausted key does not break generation.
const clients: Groq[] = config.groqApiKeys.map((apiKey) => new Groq({ apiKey }));
let cursor = 0;
const isReasoningModel = /gpt-oss/i.test(config.groqModel);

function nextClientIndex(): number {
  const i = cursor % clients.length;
  cursor = (cursor + 1) % clients.length;
  return i;
}

export interface GenerateParams {
  source: string;
  channel: Channel;
  tone: Tone;
}

// Offline/demo generator used when no Groq key is configured yet.
function mockGenerate({ source, channel, tone }: GenerateParams): string {
  const label = CHANNEL_LABELS[channel];
  const snippet = source.trim().slice(0, 160);
  return [
    `[Demo mode. No Groq API key configured.]`,
    ``,
    `${label} in a ${tone} tone, generated from your source:`,
    ``,
    `${snippet}${source.length > 160 ? "..." : ""}`,
    ``,
    `Add a Groq API key to backend/.env to enable real AI generation.`,
  ].join("\n");
}

/**
 * Call the model once, rotating keys and failing over on quota/auth errors.
 */
async function callModel(
  system: string,
  user: string,
  temperature: number,
  maxTokens: number
): Promise<string> {
  const messages = [
    { role: "system" as const, content: system },
    { role: "user" as const, content: user },
  ];

  let lastError: unknown = null;
  for (let attempt = 0; attempt < clients.length; attempt++) {
    const idx = nextClientIndex();
    try {
      const completion = await clients[idx].chat.completions.create({
        model: config.groqModel,
        temperature,
        top_p: 0.9,
        max_tokens: maxTokens,
        messages,
        // gpt-oss models reason before answering. Low effort keeps latency
        // down and leaves the token budget for the actual content.
        ...(isReasoningModel ? { reasoning_effort: "low" } : {}),
      } as ChatCompletionCreateParamsNonStreaming);
      const text = completion.choices[0]?.message?.content?.trim();
      if (text) return sanitizeOutput(text);
      throw new Error("Empty completion");
    } catch (err) {
      lastError = err;
      const status = (err as { status?: number })?.status;
      if (status === 429 || status === 401 || status === 403) continue;
      throw err;
    }
  }
  throw lastError ?? new Error("All Groq API keys failed.");
}

/**
 * Strip characters we never want in brand output: emoji and em/en dashes.
 * This is a safety net on top of the prompt instructions.
 */
function sanitizeOutput(text: string): string {
  return text
    .replace(/\s*\u2014\s*/g, " - ") // em dash to spaced hyphen so words do not run together
    .replace(/[\u2013\u2012\u2011]/g, "-") // en/figure/non-breaking dash to hyphen
    .replace(/[\u2018\u2019\u201B]/g, "'") // curly single quotes to straight
    .replace(/[\u201C\u201D]/g, '"') // curly double quotes to straight
    .replace(/\u2026/g, "...") // ellipsis to three dots
    .replace(
      /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2190}-\u{21FF}\u{2B00}-\u{2BFF}\uFE0F]/gu,
      ""
    )
    .replace(/\*\*(.+?)\*\*/g, "$1") // strip markdown bold
    .replace(/^#{1,6}\s+/gm, "") // strip markdown headings
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

// Long-form tools (scripts, outlines) get a larger output budget.
function tokenBudget(channel: Channel): number {
  return LONG_FORM_CHANNELS.has(channel) ? 4000 : 2000;
}

export async function generateContent(params: GenerateParams): Promise<string> {
  if (!isGroqConfigured() || clients.length === 0) {
    return mockGenerate(params);
  }
  return callModel(SYSTEM_PROMPT, buildUserPrompt(params), 0.75, tokenBudget(params.channel));
}

/**
 * Turn a rough idea into a detailed, cinematic text-to-video prompt.
 */
export async function writeVideoPrompt(idea: string, aspectRatio: string): Promise<string> {
  if (!isGroqConfigured() || clients.length === 0) {
    return idea.trim();
  }
  const system = `You write prompts for AI text-to-video models. Given a rough idea, write one vivid prompt of 60 to 110 words describing a single continuous shot: the subject, the action, the setting, lighting, mood, camera movement, and visual style. Frame it for a ${aspectRatio} video. Use concrete visual language only. No dialogue, no on-screen text, no lists, no preamble. Output only the prompt.`;
  const text = await callModel(system, idea.trim(), 0.8, 1500);
  return text.replace(/^["']|["']$/g, "").slice(0, 1500);
}

/**
 * Generate several distinct variations of the same request. Slightly varies
 * temperature per variation so the options are meaningfully different.
 */
export async function generateVariations(
  params: GenerateParams,
  count: number
): Promise<string[]> {
  const n = Math.min(Math.max(count, 1), 3);

  if (!isGroqConfigured() || clients.length === 0) {
    return Array.from({ length: n }, () => mockGenerate(params));
  }

  const user = buildUserPrompt(params);
  const temps = [0.7, 0.85, 1.0];
  const results = await Promise.all(
    Array.from({ length: n }, (_, i) =>
      callModel(
        SYSTEM_PROMPT +
          "\nThis is one of several variations. Make it distinct in angle and opening from a typical take.",
        user,
        temps[i] ?? 0.8,
        tokenBudget(params.channel)
      )
    )
  );
  return results;
}
