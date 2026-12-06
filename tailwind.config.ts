import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#1E2150",
        brand: { DEFAULT: "#2F3592", dark: "#242A75", soft: "#E6E8FA" },
        sun: { DEFAULT: "#FFC83D", dark: "#E6AC14" },
        ok: { DEFAULT: "#1FA67A", soft: "#DDF4EC" },
        bad: { DEFAULT: "#E5484D", soft: "#FDE5E6" },
        paper: "#F4F6FD",
      },
      fontFamily: { sans: ["var(--font-nunito)", "system-ui", "sans-serif"] },
      borderRadius: { xl2: "1.25rem" },
    },
  },
  plugins: [],
};
export default config;
