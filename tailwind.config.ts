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
        // Warm, dark lounge surfaces
        obsidian: {
          950: "#0C0A09",
          900: "#141210",
          850: "#1C1917",
          800: "#292524",
          700: "#44403C",
        },
        espresso: {
          950: "#0C0A08",
          900: "#1C1917",
          850: "#292524",
          800: "#44403C",
        },
        // Champagne for restrained labels and decorative details
        champagne: {
          300: "#F7E8C4",
          400: "#E6C98D",
          500: "#C9A96D",
          600: "#A16207",
          700: "#854D0E",
        },
        // Dark-background CTA with white text meets contrast requirements
        gold: {
          300: "#E6C98D",
          400: "#B7791F",
          500: "#A16207",
          600: "#854D0E",
        },
        // Soft neutral text
        ice: {
          50: "#FBF8F1",
          100: "#F3EEE3",
          200: "#E2D9C9",
          300: "#C9BEAA",
          400: "#A89D8A",
          500: "#807766",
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
          400: "#8DB59A",
          500: "#355F48",
          600: "#294938",
        },
        ivory: {
          DEFAULT: "#F5F1E9",
          muted: "#A89D8A",
          subtle: "#807766",
        },
      },
      fontFamily: {
        serif: ["var(--font-display)", "Cormorant", "Georgia", "serif"],
        sans: ["var(--font-body)", "Montserrat", "system-ui", "sans-serif"],
      },
      boxShadow: {
        'chill-subtle': '0 12px 30px -8px rgba(0, 0, 0, 0.45)',
        'frost-glow': '0 0 25px -8px rgba(230, 201, 141, 0.1)',
        'champagne-soft': '0 0 20px -7px rgba(161, 98, 7, 0.22)',
      },
      backgroundImage: {
        'sweet-dark': 'linear-gradient(180deg, #0C0A09 0%, #141210 50%, #0C0A09 100%)',
        'cold-shimmer': 'linear-gradient(135deg, rgba(251, 248, 241, 0.04) 0%, rgba(161, 98, 7, 0.05) 50%, rgba(251, 248, 241, 0.04) 100%)',
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
    },
  },
  plugins: [],
};
export default config;
