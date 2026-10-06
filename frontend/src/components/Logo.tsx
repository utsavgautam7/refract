import type { SVGProps } from "react";

export function LogoMark({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true" {...props}>
      <defs>
        <linearGradient id="securai-mark" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop stopColor="#7b68ee" />
          <stop offset="1" stopColor="#4535a3" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill="url(#securai-mark)" />
      <path
        d="M22.5 10.5C21 8.7 18.9 8 16.2 8c-3.5 0-5.8 1.6-5.8 4.1 0 2.1 1.6 3.3 5.5 4.1 4 .8 5.7 2 5.7 4.4 0 2.7-2.4 4.4-6 4.4-2.8 0-5.2-1-6.7-2.9"
        stroke="#fff"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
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
        SecurAI
      </span>
    </span>
  );
}
