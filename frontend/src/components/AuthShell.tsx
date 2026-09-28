import Link from "next/link";
import type { ReactNode } from "react";
import { BrandIcon } from "@/components/BrandIcons";
import { Logo } from "@/components/Logo";
import { PLATFORM_STRIP } from "@/lib/tools";

interface Props {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}

export function AuthShell({ title, subtitle, children, footer }: Props) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="flex flex-col px-6 py-8 sm:px-12">
        <Link href="/" aria-label="Refract home" className="w-fit">
          <Logo />
        </Link>
        <div className="flex flex-1 items-center justify-center py-12">
          <div className="w-full max-w-sm animate-fadeup">
            <h1 className="text-3xl font-extrabold tracking-tight text-ink-900">{title}</h1>
            <p className="mt-2 text-sm text-ink-500">{subtitle}</p>
            <div className="mt-8">{children}</div>
            <div className="mt-8 text-center text-sm text-ink-500">{footer}</div>
          </div>
        </div>
        <p className="text-center text-xs text-ink-400">
          By continuing you agree to our{" "}
          <Link href="/terms" className="underline hover:text-ink-700">
            Terms
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="underline hover:text-ink-700">
            Privacy Policy
          </Link>
          .
        </p>
      </div>

      <div className="relative hidden overflow-hidden bg-gradient-to-br from-purple-600 via-purple-700 to-purple-900 lg:block">
        <div className="absolute inset-0 opacity-30 [background:radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.4),transparent_35%),radial-gradient(circle_at_80%_85%,rgba(255,255,255,0.25),transparent_40%)]" />
        <div className="relative flex h-full flex-col justify-center px-14">
          <h2 className="max-w-md text-4xl font-bold leading-tight tracking-tight text-white">
            One idea. Every channel.
          </h2>
          <p className="mt-4 max-w-md text-purple-100">
            Scripts, threads, posts, emails, ad copy, and short AI videos from a single source.
          </p>
          <div className="mt-12 grid max-w-md grid-cols-4 gap-3">
            {PLATFORM_STRIP.slice(0, 12).map((b) => (
              <span
                key={b}
                className="grid aspect-square place-items-center rounded-2xl bg-white/95 shadow-lg shadow-purple-950/20"
              >
                <BrandIcon name={b} className="h-7 w-7" />
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
