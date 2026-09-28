import { BrandIcon, type BrandName } from "@/components/BrandIcons";

interface Props {
  brands: BrandName[];
  size?: "sm" | "md";
}

/**
 * Real platform logos in soft tiles. Multiple platforms overlap slightly.
 */
export function ToolIcon({ brands, size = "md" }: Props) {
  const tile = size === "sm" ? "h-8 w-8 rounded-xl" : "h-11 w-11 rounded-2xl";
  const icon = size === "sm" ? "h-4 w-4" : "h-5 w-5";
  return (
    <span className="flex items-center">
      {brands.slice(0, 3).map((b, i) => (
        <span
          key={b}
          className={`${tile} grid place-items-center border border-ink-200/80 bg-white shadow-sm ${
            i > 0 ? (size === "sm" ? "-ml-2" : "-ml-3") : ""
          }`}
          style={{ zIndex: 10 - i }}
        >
          <BrandIcon name={b} className={icon} />
        </span>
      ))}
    </span>
  );
}
