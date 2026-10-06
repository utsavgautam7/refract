import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/lib/auth-context";

const font = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const siteUrl = "https://secur-ai.tech";

const description =
  "SecurAI turns one idea into YouTube scripts, X threads, LinkedIn posts, newsletters, cold emails, ad copy, and short AI videos. Write once, publish everywhere.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "SecurAI | One idea, every channel",
  description,
  applicationName: "SecurAI",
  keywords: ["AI content", "content repurposing", "YouTube script", "AI video", "social media", "SaaS"],
  openGraph: {
    title: "SecurAI | One idea, every channel",
    description,
    siteName: "SecurAI",
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "SecurAI. One idea. Every channel." }],
  },
  twitter: {
    card: "summary_large_image",
    title: "SecurAI | One idea, every channel",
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
