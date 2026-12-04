import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Gece mavisi mürekkep + güneş sarısı + nane: çocuk dostu ama sakin
        ink: { DEFAULT: "#1F2A5C", soft: "#4A5688", faint: "#8A93B8" },
        paper: "#F5F7FF",
        sun: { DEFAULT: "#FFC83D", dark: "#E5A800" },
        mint: { DEFAULT: "#2FBF9B", dark: "#1E9B7C", soft: "#DDF5EE" },
        coral: { DEFAULT: "#FF6B6B", soft: "#FFE3E3" },
        sky: { soft: "#E3EBFF" },
      },
      fontFamily: {
        sans: ["var(--font-nunito)", "system-ui", "sans-serif"],
      },
      borderRadius: { xl2: "1.25rem" },
      boxShadow: { chunky: "0 4px 0 0 rgba(31,42,92,0.18)" },
    },
  },
  plugins: [],
};
export default config;
