export type Plan = "free" | "pro" | "business";

export interface User {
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

export interface PlanTier {
  id: Plan;
  name: string;
  price: number;
  monthlyCredits: number;
  available: boolean;
  videoLimit: number | null;
  tagline: string;
  features: string[];
}

export interface ChannelMeta {
  id: string;
  label: string;
  category: "Social" | "Video" | "Writing" | "Marketing";
  description: string;
}

export interface ToneMeta {
  id: string;
  label: string;
  description: string;
}

export interface Meta {
  channels: ChannelMeta[];
  tones: ToneMeta[];
  googleClientId: string | null;
  video: {
    enabled: boolean;
    creditCost: number;
    provider: string | null;
    durations: number[];
    aspectRatios: string[];
    costs: Record<string, number>;
  };
}

export type VideoStatus = "queued" | "processing" | "completed" | "failed";

export interface VideoJob {
  id: string;
  prompt: string;
  aspectRatio: string;
  duration: number;
  status: VideoStatus;
  videoUrl: string | null;
  error: string | null;
  creditsUsed: number;
  refunded: boolean;
  createdAt: string;
}

export interface Generation {
  id: string;
  channel: string;
  tone: string;
  output: string;
  source?: string;
  creditsUsed?: number;
  favorite?: boolean;
  createdAt: string;
}
