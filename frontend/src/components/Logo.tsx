import type { SVGProps } from "react";

/**
 * Refract brand mark: an R whose leg splits into three rays, the way a prism
 * splits one beam of light. One idea in, every channel out.
 */
export function LogoMark({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true" {...props}>
      <defs>
        <linearGradient id="refract-mark" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop stopColor="#7b68ee" />
          <stop offset="1" stopColor="#4535a3" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill="url(#refract-mark)" />
      <path
        d="M10.5 24V8h5.3a4.35 4.35 0 0 1 0 8.7h-5.3"
        stroke="#fff"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M15 16.7 20.4 24" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M15 16.7 24.2 21.6" stroke="#fff" strokeOpacity="0.75" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M15 16.7 25.4 17.4" stroke="#fff" strokeOpacity="0.5" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ className = "", dark = false }: { className?: string; dark?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark className="h-8 w-8" />
      <span
        className={`text-[19px] font-extrabold tracking-[-0.03em] ${dark ? "text-white" : "text-ink-900"}`}
      >
        Refract
      </span>
    </span>
  );
}
