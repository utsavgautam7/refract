export type Block =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "quote"; text: string };

export interface Post {
  slug: string;
  cover: "week" | "hooks" | "formats";
  title: string;
  excerpt: string;
  category: string;
  date: string; // ISO
  readMinutes: number;
  body: Block[];
}

export const POSTS: Post[] = [
  {
    slug: "one-idea-a-week-of-content",
    cover: "week",
    title: "How to turn one idea into a week of content",
    excerpt:
      "A simple repurposing system that takes a single article or video and spreads it across every channel without writing from scratch.",
    category: "Strategy",
    date: "2026-09-28",
    readMinutes: 5,
    body: [
      {
        type: "p",
        text: "Most creators do not have an ideas problem. They have a distribution problem. A good article gets published, shared once, and then sinks. The research, the examples, and the opinion inside it are still valuable, but nobody sees them again.",
      },
      {
        type: "p",
        text: "Repurposing fixes that. Instead of writing seven new things this week, you write one thing well and reshape it seven times. Here is the system we use.",
      },
      { type: "h2", text: "Start with a source that has substance" },
      {
        type: "p",
        text: "Repurposing only works when there is something worth repeating. A long article, a podcast transcript, a talk, or a detailed customer story all work. A vague paragraph does not. Before you start, write down the one sentence you would underline if you were reading the piece. That is your core idea, and every format should point back to it.",
      },
      { type: "h2", text: "Map the idea to each channel" },
      {
        type: "ul",
        items: [
          "Monday: a LinkedIn post that tells the story behind the idea.",
          "Tuesday: an X thread that breaks the idea into five or six clear steps.",
          "Wednesday: a short video script with a strong hook in the first two seconds.",
          "Thursday: a newsletter section that adds one extra example your subscribers have not seen.",
          "Friday: an Instagram caption that turns the takeaway into a single, quotable line.",
        ],
      },
      { type: "h2", text: "Change the angle, not just the length" },
      {
        type: "p",
        text: "The biggest mistake is copying the same paragraph into every platform and trimming it to fit. Each channel rewards a different entry point. LinkedIn rewards a personal lesson. X rewards a sharp claim followed by proof. Short video rewards a visual promise. Keep the idea the same and change the door people walk through to reach it.",
      },
      { type: "h2", text: "Batch the work" },
      {
        type: "p",
        text: "Do all the reshaping in one sitting while the idea is fresh. With Refract that means pasting the source once, switching between tools, and saving the versions you like to favorites. Then schedule them across the week. One focused hour replaces five scattered ones.",
      },
      {
        type: "quote",
        text: "Write one thing well. Publish it everywhere. Then move on to the next idea.",
      },
    ],
  },
  {
    slug: "writing-hooks-that-stop-the-scroll",
    cover: "hooks",
    title: "Writing hooks that stop the scroll",
    excerpt:
      "The first line decides whether anyone reads the second. Ten hook patterns that work on every platform, with examples.",
    category: "Writing",
    date: "2026-09-24",
    readMinutes: 6,
    body: [
      {
        type: "p",
        text: "On every feed, your first line competes with everything else on the screen. If it does not earn attention in a second or two, the rest of your post does not matter. The good news is that strong hooks follow patterns you can learn.",
      },
      { type: "h2", text: "Ten patterns worth stealing" },
      {
        type: "ul",
        items: [
          "The bold claim: state something most people would push back on.",
          "The specific number: numbers feel concrete and promise a clear payoff.",
          "The direct question: ask the question your reader is already asking themselves.",
          "The mistake callout: name an error your reader is probably making.",
          "The before and after: show where you started and where you ended up.",
          "The contrarian take: disagree with common advice and say why.",
          "The story opener: drop the reader into the middle of a moment.",
          "The curiosity gap: hint at an answer without giving it away.",
          "The challenge: invite the reader to try something.",
          "The result first: lead with the outcome, then explain how.",
        ],
      },
      { type: "h2", text: "Make it specific" },
      {
        type: "p",
        text: "Vague hooks fail. Compare a line about growing your audience with a line about going from 200 to 10,000 newsletter readers in a year by changing one habit. The second one is longer, but it is concrete, and concrete earns attention.",
      },
      { type: "h2", text: "Match the hook to the platform" },
      {
        type: "p",
        text: "On LinkedIn the hook must work in the preview before the see more cut. On X it must stand alone as a single post. In a short video it has to be spoken in under two seconds while something interesting happens on screen. The Video Hook Ideas tool in Refract generates ten openers at once, each using a different pattern, so you can pick the one that fits.",
      },
      { type: "h2", text: "Test more than one" },
      {
        type: "p",
        text: "You rarely know which hook will land. Write three, publish the strongest, and keep the others for when you repost. Over time you will see which patterns your audience responds to, and your first drafts will get better.",
      },
    ],
  },
  {
    slug: "why-every-platform-needs-its-own-format",
    cover: "formats",
    title: "Why every platform needs its own format",
    excerpt:
      "Length, structure, and rhythm change from channel to channel. Here is what each major platform rewards and how to write for it.",
    category: "Platforms",
    date: "2026-09-20",
    readMinutes: 5,
    body: [
      {
        type: "p",
        text: "Posting the same text everywhere is tempting because it is fast. It is also why so much cross-posted content underperforms. Each platform trains its audience to expect a certain shape, and content that ignores that shape feels out of place.",
      },
      { type: "h2", text: "YouTube" },
      {
        type: "p",
        text: "Long-form video lives or dies in the first 30 seconds. State the payoff immediately, skip the long intro, and structure the script into clear sections with an open loop midway to hold attention. Descriptions should front-load the value in the first two lines, since that is all most viewers see.",
      },
      { type: "h2", text: "Shorts, Reels, and TikTok" },
      {
        type: "p",
        text: "Vertical video is about pace. Every line should earn the next, on-screen text should reinforce what is said, and the whole thing should fit in under a minute. One idea per video is plenty.",
      },
      { type: "h2", text: "X" },
      {
        type: "p",
        text: "Threads work when each post is a complete thought. Lead with tension or a clear promise, number the posts, and end with a single call to action. Keep each post comfortably under the character limit.",
      },
      { type: "h2", text: "LinkedIn" },
      {
        type: "p",
        text: "Short paragraphs with plenty of white space, a first line that works as a headline, and a personal lesson rather than a pitch. End with a question that invites people to share their own experience.",
      },
      { type: "h2", text: "Email" },
      {
        type: "p",
        text: "Newsletters reward depth and a friendly voice. Cold emails reward brevity: a relevant first line, one clear benefit, and a small ask. In both, the subject line is the hook.",
      },
      { type: "h2", text: "Let the tools carry the rules" },
      {
        type: "p",
        text: "Remembering every platform's rules is exactly the kind of repetitive work software should do. Each Refract tool has these rules built into its instructions, so you can focus on the idea and let the format take care of itself.",
      },
    ],
  },
];

export const getPost = (slug: string) => POSTS.find((p) => p.slug === slug);

export const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
