import { BrandIcon, type BrandName } from "@/components/BrandIcons";

export type CoverKind = "week" | "hooks" | "formats";

interface Props {
  kind: CoverKind;
  className?: string;
}

const BACKGROUNDS: Record<CoverKind, string> = {
  week: "from-purple-500 via-purple-600 to-purple-800",
  hooks: "from-purple-400 via-purple-600 to-purple-900",
  formats: "from-purple-600 via-purple-700 to-purple-950",
};

function Tile({ brand, className = "" }: { brand: BrandName; className?: string }) {
  return (
    <span
      className={`grid h-9 w-9 flex-none place-items-center rounded-xl bg-white shadow-md shadow-purple-950/20 ${className}`}
    >
      <BrandIcon name={brand} className="h-[18px] w-[18px]" />
    </span>
  );
}

/** One idea fanning out into a week of posts. */
function WeekArt() {
  const days: { day: string; brand: BrandName }[] = [
    { day: "Mon", brand: "linkedin" },
    { day: "Tue", brand: "x" },
    { day: "Wed", brand: "youtubeshorts" },
    { day: "Thu", brand: "substack" },
    { day: "Fri", brand: "instagram" },
  ];
  return (
    <div className="flex w-full max-w-md items-center gap-4">
      <div className="flex-none rounded-2xl bg-white/95 px-4 py-3 shadow-lg shadow-purple-950/20">
        <p className="text-[10px] font-bold uppercase tracking-wider text-purple-600">Source</p>
        <p className="mt-1 text-sm font-bold text-ink-900">One idea</p>
        <div className="mt-2 space-y-1">
          <div className="h-1.5 w-16 rounded-full bg-ink-200" />
          <div className="h-1.5 w-12 rounded-full bg-ink-100" />
        </div>
      </div>
      <svg viewBox="0 0 40 120" className="h-28 w-8 flex-none text-white/60" fill="none" aria-hidden="true">
        {[12, 36, 60, 84, 108].map((y) => (
          <path key={y} d={`M2 60 C 22 60, 18 ${y}, 38 ${y}`} stroke="currentColor" strokeWidth="1.5" />
        ))}
      </svg>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        {days.map((d) => (
          <div
            key={d.day}
            className="flex items-center gap-2 rounded-xl bg-white/15 py-1 pl-1 pr-3 backdrop-blur-sm"
          >
            <span className="grid h-6 w-6 flex-none place-items-center rounded-lg bg-white">
              <BrandIcon name={d.brand} className="h-3.5 w-3.5" />
            </span>
            <span className="text-[11px] font-semibold text-white">{d.day}</span>
            <span className="h-1 flex-1 rounded-full bg-white/30" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** A feed where only the post with a strong first line stands out. */
function HooksArt() {
  return (
    <div className="relative w-full max-w-sm">
      <div className="space-y-2">
        <div className="rounded-2xl bg-white/15 p-3 backdrop-blur-sm">
          <div className="h-1.5 w-3/4 rounded-full bg-white/40" />
          <div className="mt-2 h-1.5 w-1/2 rounded-full bg-white/25" />
        </div>
        <div className="relative rounded-2xl bg-white p-3.5 shadow-xl shadow-purple-950/30 ring-2 ring-white/60">
          <div className="flex items-center gap-2">
            <span className="grid h-6 w-6 place-items-center rounded-full bg-ink-900 text-white">
              <BrandIcon name="x" className="h-3 w-3" mono />
            </span>
            <div className="h-1.5 w-16 rounded-full bg-ink-200" />
            <span className="ml-auto rounded-full bg-purple-100 px-2 py-0.5 text-[10px] font-bold text-purple-700">
              Hook
            </span>
          </div>
          <p className="mt-2.5 text-[13px] font-bold leading-snug text-ink-900">
            You wrote one great article last month. Then it disappeared.
          </p>
          <div className="mt-2 h-1.5 w-2/3 rounded-full bg-ink-100" />
        </div>
        <div className="rounded-2xl bg-white/15 p-3 backdrop-blur-sm">
          <div className="h-1.5 w-2/3 rounded-full bg-white/40" />
          <div className="mt-2 h-1.5 w-2/5 rounded-full bg-white/25" />
        </div>
      </div>
    </div>
  );
}

/** Each platform gets content in a different shape. */
function FormatsArt() {
  const items: { brand: BrandName; label: string; shape: "wide" | "tall" | "lines" | "square" }[] = [
    { brand: "youtube", label: "16:9", shape: "wide" },
    { brand: "tiktok", label: "9:16", shape: "tall" },
    { brand: "x", label: "Thread", shape: "lines" },
    { brand: "instagram", label: "1:1", shape: "square" },
  ];
  return (
    <div className="flex w-full max-w-md items-end justify-center gap-3">
      {items.map((it) => (
        <div key={it.brand} className="flex flex-col items-center gap-2">
          <div className="rounded-2xl bg-white/95 p-2 shadow-lg shadow-purple-950/20">
            {it.shape === "wide" && <div className="h-10 w-[72px] rounded-lg bg-gradient-to-br from-red-100 to-red-200" />}
            {it.shape === "tall" && <div className="h-[88px] w-12 rounded-lg bg-gradient-to-b from-ink-100 to-ink-300" />}
            {it.shape === "square" && <div className="h-14 w-14 rounded-lg bg-gradient-to-br from-pink-100 to-orange-100" />}
            {it.shape === "lines" && (
              <div className="w-16 space-y-1.5 py-1">
                {[100, 80, 90, 60].map((w, i) => (
                  <div key={i} className="h-1.5 rounded-full bg-ink-200" style={{ width: `${w}%` }} />
                ))}
              </div>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            <Tile brand={it.brand} className="h-6 w-6 rounded-lg [&>svg]:h-3 [&>svg]:w-3" />
            <span className="text-[11px] font-semibold text-white">{it.label}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Illustrated blog cover. Each post gets artwork that shows its idea instead
 * of an empty gradient.
 */
export function BlogCover({ kind, className = "" }: Props) {
  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-br p-6 ${BACKGROUNDS[kind]} ${className}`}
      aria-hidden="true"
    >
      <div className="absolute inset-0 opacity-20 [background-image:radial-gradient(rgba(255,255,255,0.9)_1px,transparent_1px)] [background-size:18px_18px]" />
      <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
      <div className="relative flex w-full justify-center">
        {kind === "week" && <WeekArt />}
        {kind === "hooks" && <HooksArt />}
        {kind === "formats" && <FormatsArt />}
      </div>
    </div>
  );
}
