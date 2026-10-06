import Link from "next/link";
import { Logo } from "@/components/Logo";

const columns = [
  {
    title: "Product",
    links: [
      { label: "Writing tools", href: "/#tools" },
      { label: "AI video generator", href: "/#video" },
      { label: "How it works", href: "/#how" },
      { label: "Pricing", href: "/pricing" },
      { label: "Changelog", href: "/changelog" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Blog", href: "/blog" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Terms of Service", href: "/terms" },
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Security", href: "/security" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-ink-200/70 bg-white">
      <div className="container-page grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-500">
            One idea, every channel. Scripts, posts, emails, and AI video from a single
            source.
          </p>
          <Link
            href="/register"
            className="mt-6 inline-flex text-sm font-semibold text-purple-700 hover:text-purple-800"
          >
            Create a free account
          </Link>
        </div>
        {columns.map((col) => (
          <div key={col.title}>
            <h3 className="text-sm font-semibold text-ink-900">{col.title}</h3>
            <ul className="mt-4 space-y-3 text-sm">
              {col.links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-ink-500 transition-colors hover:text-ink-900"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-ink-100">
        <div className="container-page flex flex-col gap-2 py-6 text-xs text-ink-400 sm:flex-row sm:items-center sm:justify-between">
          <p>Copyright {new Date().getFullYear()} Secur AI Pvt. Ltd. All rights reserved.</p>
          <p>
            Platform names and logos are trademarks of their owners. SecurAI is not
            affiliated with them.
          </p>
        </div>
      </div>
    </footer>
  );
}
