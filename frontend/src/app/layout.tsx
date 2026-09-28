import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/lib/auth-context";

const font = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

// Set NEXT_PUBLIC_SITE_URL to your real domain in production so share links
// and Open Graph images resolve correctly.
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

const description =
  "Refract turns one idea into YouTube scripts, X threads, LinkedIn posts, newsletters, cold emails, ad copy, and short AI videos. Write once, publish everywhere.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Refract | One idea, every channel",
  description,
  applicationName: "Refract",
  keywords: ["AI content", "content repurposing", "YouTube script", "AI video", "social media", "SaaS"],
  openGraph: {
    title: "Refract | One idea, every channel",
    description,
    siteName: "Refract",
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Refract. One idea. Every channel." }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Refract | One idea, every channel",
    description,
    images: ["/og-image.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#5340c9",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={font.variable}>
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
