import type { BrandName } from "@/components/BrandIcons";

export type ToolCategory = "Social" | "Video" | "Writing" | "Marketing";

export interface ToolInfo {
  id: string;
  label: string;
  blurb: string;
  category: ToolCategory;
  /** Platforms this tool writes for. Rendered as real brand logos. */
  brands: BrandName[];
}

/**
 * Display catalog for the writing tools. IDs match the backend CHANNELS list.
 * The dashboard still reads labels from /api/meta and uses this for logos.
 */
export const TOOLS: ToolInfo[] = [
  {
    id: "youtube_script",
    label: "YouTube Script",
    blurb: "A full long-form script with a timed hook, sections, B-roll notes, and title ideas.",
    category: "Video",
    brands: ["youtube"],
  },
  {
    id: "shorts_script",
    label: "Shorts and Reels Script",
    blurb: "Fast vertical scripts under 60 seconds with on-screen text cues.",
    category: "Video",
    brands: ["youtubeshorts", "tiktok", "instagram"],
  },
  {
    id: "video_hooks",
    label: "Video Hook Ideas",
    blurb: "Ten scroll-stopping openers, each using a different technique.",
    category: "Video",
    brands: ["tiktok", "youtubeshorts"],
  },
  {
    id: "youtube_description",
    label: "YouTube Description",
    blurb: "Search friendly descriptions with chapters and keywords.",
    category: "Video",
    brands: ["youtube"],
  },
  {
    id: "twitter_thread",
    label: "X Thread",
    blurb: "Hook-driven threads of 5 to 7 posts that earn the scroll.",
    category: "Social",
    brands: ["x"],
  },
  {
    id: "linkedin_post",
    label: "LinkedIn Post",
    blurb: "Authority posts with a first line that shows in the feed preview.",
    category: "Social",
    brands: ["linkedin"],
  },
  {
    id: "instagram_caption",
    label: "Instagram Caption",
    blurb: "Punchy captions with a clear call to action and relevant hashtags.",
    category: "Social",
    brands: ["instagram"],
  },
  {
    id: "newsletter",
    label: "Newsletter Section",
    blurb: "One tight section with a heading, real value, and a takeaway.",
    category: "Writing",
    brands: ["substack"],
  },
  {
    id: "blog_outline",
    label: "Blog Post Outline",
    blurb: "SEO friendly outlines with title options and a target keyword.",
    category: "Writing",
    brands: ["wordpress"],
  },
  {
    id: "blog_intro",
    label: "Blog Intro",
    blurb: "Openings that name the problem and pull readers into the piece.",
    category: "Writing",
    brands: ["medium"],
  },
  {
    id: "cold_email",
    label: "Cold Email",
    blurb: "Short, personal outreach with three subject line options.",
    category: "Marketing",
    brands: ["gmail"],
  },
  {
    id: "ad_copy",
    label: "Ad Copy",
    blurb: "Meta and Google ad variations that stay inside character limits.",
    category: "Marketing",
    brands: ["meta", "googleads"],
  },
  {
    id: "product_description",
    label: "Product Description",
    blurb: "Benefit-led product page copy ready for your store.",
    category: "Marketing",
    brands: ["shopify"],
  },
];

export const VIDEO_TOOL: ToolInfo = {
  id: "ai_video",
  label: "AI Video Generator",
  blurb: "Describe a scene and get a short AI generated video clip for Shorts, Reels, and TikTok.",
  category: "Video",
  brands: ["youtubeshorts", "tiktok", "instagram"],
};

export const toolById = (id: string) => TOOLS.find((t) => t.id === id);

/** Every platform logo shown in the landing page strip. */
export const PLATFORM_STRIP: BrandName[] = [
  "youtube",
  "tiktok",
  "instagram",
  "x",
  "linkedin",
  "substack",
  "medium",
  "wordpress",
  "gmail",
  "meta",
  "googleads",
  "shopify",
];
