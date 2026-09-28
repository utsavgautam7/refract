export type Plan = "free" | "pro" | "business";

export interface PlanTier {
  id: Plan;
  name: string;
  price: number; // monthly USD
  monthlyCredits: number;
  /** Paid plans are not purchasable yet. Only available plans can be selected. */
  available: boolean;
  /** Maximum AI videos an account on this plan can render. null means limited only by credits. */
  videoLimit: number | null;
  tagline: string;
  features: string[];
}

export const PLANS: Record<Plan, PlanTier> = {
  free: {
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
  pro: {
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
  business: {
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
};

export interface UserRow {
  id: string;
  email: string;
  name: string;
  password_hash: string | null;
  google_id: string | null;
  avatar_url: string | null;
  plan: Plan;
  credits: number;
  videos_used: number;
  created_at: string;
}

export interface PublicUser {
  id: string;
  email: string;
  name: string;
  avatarUrl: string | null;
  plan: Plan;
  credits: number;
  videosUsed: number;
  videoLimit: number | null;
  createdAt: string;
}

export interface GenerationRow {
  id: string;
  user_id: string;
  channel: string;
  tone: string;
  source: string;
  output: string;
  credits_used: number;
  favorite: boolean;
  created_at: string;
}

export const CHANNELS = [
  "twitter_thread",
  "linkedin_post",
  "instagram_caption",
  "youtube_script",
  "youtube_description",
  "shorts_script",
  "video_hooks",
  "newsletter",
  "blog_intro",
  "blog_outline",
  "cold_email",
  "ad_copy",
  "product_description",
] as const;

export type Channel = (typeof CHANNELS)[number];

export const CHANNEL_LABELS: Record<Channel, string> = {
  twitter_thread: "Twitter/X Thread",
  linkedin_post: "LinkedIn Post",
  instagram_caption: "Instagram Caption",
  youtube_script: "YouTube Script",
  youtube_description: "YouTube Description",
  shorts_script: "Shorts / Reels / TikTok Script",
  video_hooks: "Video Hook Ideas",
  newsletter: "Newsletter Section",
  blog_intro: "Blog Intro",
  blog_outline: "Blog Post Outline",
  cold_email: "Cold Email",
  ad_copy: "Ad Copy",
  product_description: "Product Description",
};

export type ChannelCategory = "Social" | "Video" | "Writing" | "Marketing";

export const CHANNEL_META: Record<Channel, { category: ChannelCategory; description: string }> = {
  twitter_thread: { category: "Social", description: "Hook-driven thread of 5 to 7 tweets" },
  linkedin_post: { category: "Social", description: "Authority post with a strong first line" },
  instagram_caption: { category: "Social", description: "Punchy caption with hashtags" },
  youtube_script: { category: "Video", description: "Full long-form video script from an idea" },
  youtube_description: { category: "Video", description: "Description with chapters and keywords" },
  shorts_script: { category: "Video", description: "Under 60 second vertical video script" },
  video_hooks: { category: "Video", description: "10 scroll-stopping opening lines" },
  newsletter: { category: "Writing", description: "One tight newsletter section" },
  blog_intro: { category: "Writing", description: "Introduction that pulls readers in" },
  blog_outline: { category: "Writing", description: "SEO friendly outline with sections" },
  cold_email: { category: "Marketing", description: "Short outreach email with subject lines" },
  ad_copy: { category: "Marketing", description: "Ad variations for Meta and Google" },
  product_description: { category: "Marketing", description: "Benefit-led product page copy" },
};

// Long-form channels need a larger output budget.
export const LONG_FORM_CHANNELS: ReadonlySet<Channel> = new Set<Channel>([
  "youtube_script",
  "blog_outline",
]);

export const TONES = ["professional", "casual", "witty", "inspirational", "bold"] as const;
export type Tone = (typeof TONES)[number];

export const TONE_META: Record<Tone, { label: string; description: string }> = {
  professional: { label: "Professional", description: "Polished and credible" },
  casual: { label: "Casual", description: "Relaxed and conversational" },
  witty: { label: "Witty", description: "Clever and playful" },
  inspirational: { label: "Inspirational", description: "Motivating and uplifting" },
  bold: { label: "Bold", description: "Direct and opinionated" },
};
