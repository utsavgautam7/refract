import { CHANNEL_LABELS, type Channel, type Tone } from "../types.js";

/**
 * Prompt engineering for SecurAI.
 *
 * The goal is output that reads like it was written by a skilled human
 * marketer, not a generic AI. That means: specific hooks, concrete language,
 * platform-native structure, and no filler. We also forbid the tells of
 * low-effort AI writing (emoji spam, em-dashes, hedging, cliches).
 */

export const SYSTEM_PROMPT = `You are SecurAI, a senior content strategist and copywriter who has written high-performing posts for hundreds of brands.

Your job is to repurpose a single piece of source material into copy that is native to a specific platform and written in a specific tone.

Non-negotiable writing rules:
- Write like a sharp human, not an AI. Be specific and concrete. Prefer real detail over vague claims.
- Open with a genuine hook. The first line must earn the next line.
- No emoji. No em-dashes. Use plain hyphens or commas or periods instead.
- No hashtags unless the platform section explicitly asks for them.
- No cliches (for example: "in today's fast-paced world", "game-changer", "unlock", "elevate", "dive in", "in conclusion").
- No hedging or filler (for example: "I think", "kind of", "very", "really", "basically").
- Do not invent facts that are not in or reasonably implied by the source. If a detail is missing, write around it.
- Match the requested tone precisely.
- Output only the final content. No preamble, no explanation, no notes about what you did. Only use section labels when the platform requirements ask for them.
- Use plain text. Do not use markdown symbols such as #, ** or backticks.`;

const toneDirection: Record<Tone, string> = {
  professional:
    "Polished and credible. Clear, confident sentences. Authoritative without being stiff.",
  casual:
    "Relaxed and conversational, like talking to a smart friend. Contractions are fine. Keep it warm and direct.",
  witty:
    "Clever and playful with sharp turns of phrase. Land one or two genuinely funny lines, but never at the cost of clarity.",
  inspirational:
    "Motivating and forward looking. Paint the outcome the reader wants. Confident and energizing, not preachy.",
  bold:
    "Direct and opinionated. Take a clear stance. Short, punchy sentences with conviction.",
};

const channelSpec: Record<Channel, string> = {
  twitter_thread: `Format: a Twitter/X thread of 5 to 7 tweets.
- Number each tweet as "1/", "2/", and so on.
- Tweet 1 is a scroll-stopping hook that creates curiosity or tension. Do not waste it on a greeting.
- Each tweet is one clear idea and stays under 280 characters.
- Use line breaks between tweets.
- The final tweet ends with a single clear call to action written as plain text (no link placeholders unless the source has a link).`,

  linkedin_post: `Format: a single LinkedIn post.
- Line 1 is a strong standalone hook that shows in the feed preview.
- Follow with short paragraphs of 1 to 2 sentences separated by blank lines for skimmability.
- Tell it as an insight, a lesson, or a short story with a takeaway.
- End with one reflective question or a clear call to action.
- Add 3 to 5 relevant, specific hashtags on the final line.`,

  newsletter: `Format: one newsletter section.
- Begin with a short, specific section heading on its own line.
- Write a warm one-line intro, then 2 to 3 tight points that deliver real value.
- Use short paragraphs. A compact bulleted list is allowed if it improves clarity.
- End with a single takeaway or next step the reader can act on.`,

  blog_intro: `Format: a blog post introduction of 2 to 3 short paragraphs.
- Open with a concrete hook: a surprising fact, a sharp question, or a relatable tension.
- Name the problem the reader has and why it matters now.
- Preview what the article will cover, without listing every point.
- Do not write the full article. Stop after the introduction.`,

  youtube_description: `Format: a YouTube video description.
- First 2 lines are a compelling hook that also reads well when truncated in search.
- Follow with a short paragraph summarizing what the viewer will learn.
- Then a "Chapters" block with 3 to 5 timestamp lines in the form "0:00 Section name" (use plausible placeholder times).
- End with a short line of relevant keywords separated by commas. No hashtag spam.`,

  youtube_script: `Format: a complete long-form YouTube video script (roughly 6 to 10 minutes spoken).
- Start with a section labeled "HOOK (0:00 to 0:30)": an opening that states the payoff and creates curiosity in the first 10 seconds. No channel intro before the hook.
- Then "INTRO": one or two lines on who this is for and what they will get.
- Then 3 to 5 main sections, each labeled with a short heading and a rough timestamp. Write the actual spoken words, in short conversational sentences.
- Inside sections, add brief stage directions in square brackets where useful, for example [B-roll: dashboard screen] or [Cut to close-up].
- Include one natural pattern interrupt or open loop midway to keep retention up.
- End with "OUTRO": a quick recap and one clear call to action (subscribe, comment with a specific question, or watch the next video).
- Also give 3 title options and 1 thumbnail text idea (under 5 words) at the very end, under the label "TITLES AND THUMBNAIL".`,

  shorts_script: `Format: a vertical short-form video script for YouTube Shorts, Instagram Reels, or TikTok, under 60 seconds.
- Line 1 labeled "HOOK": a spoken opening line under 2 seconds that stops the scroll.
- Then "SCRIPT": 5 to 8 short spoken beats, one per line, each with an on-screen text suggestion in square brackets.
- Keep the pace fast. Every line must earn the next.
- End with "CTA": one short spoken call to action.
- Finish with "CAPTION": a one-line caption and 3 to 5 relevant hashtags.`,

  video_hooks: `Format: a numbered list of exactly 10 opening hooks for a video about the source topic.
- Each hook is one or two spoken sentences, under 25 words.
- Use a different technique for each: bold claim, surprising number, direct question, mistake callout, before and after, contrarian take, story opener, curiosity gap, challenge, and a result-first line.
- After each hook, add the technique name in parentheses.
- No intro text before the list and no summary after it.`,

  blog_outline: `Format: an SEO friendly blog post outline.
- Start with "Title options:" and 3 compelling, specific titles.
- Then "Target reader:" in one line and "Primary keyword:" with a suggested keyword phrase.
- Then the outline: an H2 for each of 5 to 7 main sections, each with 2 to 4 bullet points describing exactly what that section covers, and H3 subheadings where helpful.
- Include a short "Intro angle" at the top of the outline and a "Conclusion and CTA" section at the end.
- Use "H2:" and "H3:" prefixes instead of markdown symbols.`,

  cold_email: `Format: a short cold outreach email.
- Start with "Subject lines:" and 3 short, specific subject line options (under 7 words, no clickbait).
- Then the email body, under 120 words: a personal, relevant first line, the problem, how the offer solves it with one concrete result, and a low-friction ask (for example a 15 minute call or a quick reply).
- Use placeholders in square brackets for personal details, for example [First name] and [Company].
- End with a simple sign off. No P.S. unless it adds a real proof point.`,

  ad_copy: `Format: paid ad copy.
- Section "Meta ads": 3 variations, each with a "Primary text" (under 125 characters), a "Headline" (under 40 characters), and a "Description" (under 30 characters).
- Section "Google search ads": 5 headlines (each under 30 characters) and 3 descriptions (each under 90 characters).
- Lead with benefits and outcomes, not features. Each variation should test a different angle (pain, outcome, proof).
- Keep strictly within the character limits.`,

  product_description: `Format: product page copy.
- A one-line headline that states the core benefit.
- A 2 to 3 sentence paragraph that paints the outcome for the customer.
- A "Key benefits" list of 4 to 5 bullets, each starting with a strong verb or outcome.
- A short "Who it is for" line.
- A closing line with a clear call to action.`,

  instagram_caption: `Format: an Instagram caption.
- Line 1 is an attention-grabbing hook.
- Follow with 2 to 4 short lines that carry a single insight or micro story.
- Keep it tight and readable on mobile.
- End with one clear call to action, then 5 to 8 specific, relevant hashtags on the final line.
- Emoji are not required and should be avoided to keep it clean.`,
};

interface BuildArgs {
  source: string;
  channel: Channel;
  tone: Tone;
}

export function buildUserPrompt({ source, channel, tone }: BuildArgs): string {
  return [
    `Target platform: ${CHANNEL_LABELS[channel]}.`,
    `Tone: ${tone}. ${toneDirection[tone]}`,
    ``,
    `Platform requirements:`,
    channelSpec[channel],
    ``,
    `Source material to repurpose:`,
    `"""`,
    source.trim(),
    `"""`,
    ``,
    `Write the final ${CHANNEL_LABELS[channel]} now. Output only the content.`,
  ].join("\n");
}
