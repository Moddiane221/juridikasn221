import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        forest: { DEFAULT: "#0B3D2E", 700: "#0F4D3A", 800: "#0B3D2E", 900: "#072A20" },
        emerald: { DEFAULT: "#10A068", 50: "#E8F7F0", 100: "#CDEEDD", 600: "#0E8A59", 700: "#0B7249" },
        gold: { DEFAULT: "#D4A017", 500: "#D4A017", 600: "#B8860B", 100: "#FBF1D0" },
        mist: "#F4F6F5",
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
