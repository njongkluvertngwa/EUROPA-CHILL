import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Sweet velvety dark background palette
        obsidian: {
          950: "#060709", // Deepest velvet black
          900: "#0B0C10", // Sweet dark base
          850: "#101217", // Subtle card surface
          800: "#161920", // Border & elevated surface
          700: "#222631",
        },
        espresso: {
          950: "#09090C",
          900: "#101116",
          850: "#171821",
          800: "#20222D",
        },
        // Cool & light accents (cold champagne, frosted platinum, icy whites)
        champagne: {
          300: "#F0EAD6",
          400: "#DFD2B5",
          500: "#CBB37E", // Refined, un-oversaturated muted champagne
          600: "#A8915E",
          700: "#7F6C43",
        },
        // Cold ice highlights
        ice: {
          50: "#F8FAFC",
          100: "#F1F5F9",
          200: "#E2E8F0",
          300: "#CBD5E1",
          400: "#94A3B8",
          500: "#64748B",
        },
        // Telecom brand accents for Cameroon payment gateways
        momo: {
          DEFAULT: "#FFCC00",
          dark: "#D4A500",
        },
        orangeMoney: {
          DEFAULT: "#FF6600",
          dark: "#CC5200",
        },
        sandboxPayment: {
          DEFAULT: "#10B981", // Emerald verified
          accent: "#059669",
        },
        emeraldSage: {
          400: "#3E7B5C",
          500: "#2E5A44",
          600: "#224333",
        },
        ivory: {
          DEFAULT: "#F8FAFC", // Cool clean light ivory
          muted: "#94A3B8",   // Cool slate-gray
          subtle: "#64748B",
        },
      },
      fontFamily: {
        serif: ["var(--font-playfair)", "Cormorant Garamond", "Playfair Display", "Georgia", "serif"],
        sans: ["var(--font-jakarta)", "Plus Jakarta Sans", "Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        'chill-subtle': '0 4px 20px -2px rgba(0, 0, 0, 0.5)',
        'frost-glow': '0 0 25px -5px rgba(226, 232, 240, 0.08)',
        'champagne-soft': '0 0 20px -5px rgba(203, 179, 126, 0.15)',
      },
      backgroundImage: {
        'sweet-dark': 'linear-gradient(180deg, #060709 0%, #0B0C10 50%, #060709 100%)',
        'cold-shimmer': 'linear-gradient(135deg, rgba(248, 250, 252, 0.06) 0%, rgba(203, 179, 126, 0.04) 50%, rgba(248, 250, 252, 0.06) 100%)',
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
    },
  },
  plugins: [],
};
export default config;
