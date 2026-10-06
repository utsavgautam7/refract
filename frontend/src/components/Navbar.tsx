"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "@/components/Logo";
import { useAuth } from "@/lib/auth-context";

const links = [
  { href: "/#tools", label: "Tools" },
  { href: "/#video", label: "AI Video" },
  { href: "/#how", label: "How it works" },
  { href: "/pricing", label: "Pricing" },
  { href: "/blog", label: "Blog" },
];

export function Navbar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-5">
      <div
        className={`mx-auto flex h-14 max-w-content items-center justify-between rounded-full border px-3 pl-5 transition-all duration-300 ${
          scrolled || open
            ? "border-ink-200/80 bg-white/85 shadow-soft backdrop-blur-xl"
            : "border-transparent bg-transparent"
        }`}
      >
        <Link href="/" aria-label="SecurAI home" className="shrink-0">
          <Logo />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
                pathname === l.href ? "text-ink-900" : "text-ink-500 hover:text-ink-900"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          {user ? (
            <>
              <span className="rounded-full bg-purple-50 px-3 py-1.5 text-xs font-semibold text-purple-700">
                {user.credits} credits
              </span>
              <Link href="/dashboard" className="btn-primary py-2">
                Dashboard
              </Link>
              <button onClick={logout} className="btn-ghost py-2">
                Log out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="btn-ghost py-2">
                Log in
              </Link>
              <Link href="/register" className="btn-primary py-2">
                Start free
              </Link>
            </>
          )}
        </div>

        <button
          className="grid h-10 w-10 place-items-center rounded-full hover:bg-ink-100 lg:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          <span className="relative block h-3 w-5">
            <span
              className={`absolute left-0 h-0.5 w-5 rounded bg-ink-800 transition-all duration-300 ${
                open ? "top-1.5 rotate-45" : "top-0"
              }`}
            />
            <span
              className={`absolute left-0 h-0.5 w-5 rounded bg-ink-800 transition-all duration-300 ${
                open ? "top-1.5 -rotate-45" : "top-3"
              }`}
            />
          </span>
        </button>
      </div>

      {open && (
        <div className="mx-auto mt-2 max-w-content animate-fadein rounded-3xl border border-ink-200/80 bg-white p-4 shadow-soft lg:hidden">
          <nav className="flex flex-col">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="rounded-2xl px-4 py-3 text-sm font-medium text-ink-700 hover:bg-ink-50"
              >
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="mt-3 flex gap-2 border-t border-ink-100 pt-4">
            {user ? (
              <>
                <Link href="/dashboard" className="btn-primary flex-1">
                  Dashboard
                </Link>
                <button onClick={logout} className="btn-secondary flex-1">
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="btn-secondary flex-1">
                  Log in
                </Link>
                <Link href="/register" className="btn-primary flex-1">
                  Start free
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
