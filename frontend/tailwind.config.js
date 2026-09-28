/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Purple primary accent.
        purple: {
          50: "#f4f3ff",
          100: "#ebe8fe",
          200: "#d9d3fd",
          300: "#bdb2fa",
          400: "#9b8bf5",
          500: "#7b68ee",
          600: "#6450e6",
          700: "#5340c9",
          800: "#4535a3",
          900: "#3a2e82",
          950: "#231c4f",
        },
        // Warm-neutral grays for a clean light UI.
        ink: {
          50: "#f8f8fb",
          100: "#f1f1f6",
          200: "#e6e6ee",
          300: "#d3d3df",
          400: "#a2a2b5",
          500: "#71718a",
          600: "#52526b",
          700: "#3c3c52",
          800: "#26263a",
          900: "#15151f",
        },
      },
      fontFamily: {
        sans: [
          "var(--font-sans)",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Helvetica",
          "Arial",
          "sans-serif",
        ],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "monospace"],
      },
      maxWidth: {
        content: "72rem",
      },
      boxShadow: {
        soft: "0 1px 3px rgba(21,21,31,0.04), 0 12px 32px -12px rgba(21,21,31,0.12)",
        lift: "0 2px 4px rgba(21,21,31,0.04), 0 24px 48px -16px rgba(69,53,163,0.18)",
        card: "0 1px 2px rgba(21,21,31,0.05), 0 8px 24px -12px rgba(21,21,31,0.10)",
        glow: "0 20px 60px -20px rgba(100,80,230,0.35)",
      },
      keyframes: {
        floaty: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-6px)" },
        },
        fadeup: {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        fadein: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
      },
      animation: {
        floaty: "floaty 6s ease-in-out infinite",
        fadeup: "fadeup 0.7s cubic-bezier(0.22, 1, 0.36, 1) both",
        marquee: "marquee 40s linear infinite",
        fadein: "fadein 0.4s ease-out both",
      },
    },
  },
  plugins: [],
};
