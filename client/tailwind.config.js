/**
 * AiMantra design tokens for Tailwind, built from the official logo.
 * The same values live as CSS variables in src/styles/tokens.css (the source of
 * truth), so hand-written CSS and Tailwind utilities always agree.
 *   Mantra Blue #0C74D3 (primary) · Ai Crimson #9A0002 (secondary/accent) · Tagline #922D30
 */
/** @type {import('tailwindcss').Config} */
const v = (name) => `var(--${name})`;

module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        // Poppins everywhere; `display` is kept as an alias so no component can pick another face.
        sans: ["Poppins", "ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
        display: ["Poppins", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "monospace"],
      },
      fontWeight: { normal: "400", medium: "500", semibold: "600", bold: "700" },
      colors: {
        brand: {
          DEFAULT: v("blue-500"),
          ink: v("blue-600"),
          bright: v("blue-300"),
          50: v("blue-50"),
          100: v("blue-100"),
          200: v("blue-200"),
          300: v("blue-300"),
          400: v("blue-400"),
          500: v("blue-500"),
          600: v("blue-600"),
          700: v("blue-700"),
          800: v("blue-800"),
          900: v("blue-900"),
        },
        crimson: {
          DEFAULT: v("crimson-500"),
          50: v("crimson-50"),
          100: v("crimson-100"),
          200: v("crimson-200"),
          300: v("crimson-300"),
          400: v("crimson-400"),
          500: v("crimson-500"),
          600: v("crimson-600"),
          700: v("crimson-700"),
          tagline: v("tagline"),
        },
        primary: v("primary"),
        secondary: v("secondary"),
        accent: { DEFAULT: v("accent"), soft: v("accent-soft") },
        signal: { DEFAULT: v("signal") },
        paper: { DEFAULT: v("paper"), 2: v("paper-2") },
        surface: { DEFAULT: v("surface") },
        offwhite: v("offwhite"),
        charcoal: { DEFAULT: v("charcoal"), 2: v("charcoal-2") },
        ink: { DEFAULT: v("ink"), 2: v("ink-2"), muted: v("muted"), subtle: v("subtle") },
        night: {
          DEFAULT: v("night"),
          2: v("night-2"),
          3: v("night-3"),
          text: v("night-text"),
          muted: v("night-muted"),
        },
        line: { DEFAULT: v("line"), strong: v("line-strong") },
      },
      backgroundImage: {
        "grad-brand": v("grad-brand"),
        "grad-signature": v("grad-signature"),
        "grad-stage": v("grad-stage"),
      },
      maxWidth: { site: "1280px", prose: "68ch" },
      spacing: {
        "s-1": v("space-1"),
        "s-2": v("space-2"),
        "s-3": v("space-3"),
        "s-4": v("space-4"),
        "s-5": v("space-5"),
        "s-6": v("space-6"),
        "s-7": v("space-7"),
        "s-8": v("space-8"),
        "s-9": v("space-9"),
        "s-10": v("space-10"),
      },
      borderRadius: {
        sm: v("radius-sm"),
        md: v("radius-md"),
        frame: v("radius-frame"),
        card: v("radius"),
        lg: v("radius-lg"),
        pill: v("radius-pill"),
      },
      boxShadow: {
        xs: v("shadow-xs"),
        soft: v("shadow-soft"),
        lift: v("shadow-lift"),
        brand: v("shadow-brand"),
        frame: v("shadow-frame"),
      },
      transitionTimingFunction: { out: v("ease-out"), emph: v("ease-emph"), inout: v("ease-inout") },
      transitionDuration: { 1: "180ms", 2: "350ms", 3: "700ms", 4: "1100ms" },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
