import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        // Text and page colour, swapped in dark mode (see globals.css)
        ink: "rgb(var(--ink) / <alpha-value>)",
        paper: "rgb(var(--paper) / <alpha-value>)",
        // Dark in both modes, for text on yellow
        coal: "#15171c",
        // One solid colour per product
        docs: "#c8341b",
        media: "#f5b82e",
        qr: "#0d5a48",
        // The same green where it sits directly on the page
        "qr-mark": "rgb(var(--qr-mark) / <alpha-value>)",
        // Quiet versions for large areas behind text
        "docs-tint": "rgb(var(--docs-tint) / <alpha-value>)",
        "media-tint": "rgb(var(--media-tint) / <alpha-value>)",
        "qr-tint": "rgb(var(--qr-tint) / <alpha-value>)",
      },
      keyframes: {
        "block-left": { from: { transform: "translateX(-100%)" } },
        "block-right": { from: { transform: "translateX(100%)" } },
        "block-up": { from: { transform: "translateY(100%)" } },
        square: { from: { opacity: "0", transform: "scale(0)" } },
      },
      animation: {
        "block-left": "block-left 700ms cubic-bezier(0.2, 0.8, 0.2, 1) backwards",
        "block-right": "block-right 700ms cubic-bezier(0.2, 0.8, 0.2, 1) 80ms backwards",
        "block-up": "block-up 700ms cubic-bezier(0.2, 0.8, 0.2, 1) 160ms backwards",
        square: "square 260ms ease-out backwards",
      },
      fontFamily: {
        sans: ["var(--font-archivo)", "Arial", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
