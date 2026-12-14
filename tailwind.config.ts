import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#FBFAF6",
        bone: "#EEF1EB",
        ink: "#15201A",
        forest: "#1E5A43",
        amber: { DEFAULT: "#A8791F", deep: "#7E5A12" },
        clay: "#5F6B64",
      },
      fontFamily: {
        display: ["var(--font-sans)", "system-ui", "sans-serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      keyframes: {
        marquee: { "0%": { transform: "translateX(0)" }, "100%": { transform: "translateX(-50%)" } },
        shine: { "0%": { transform: "translateX(-120%) skewX(-20deg)" }, "60%,100%": { transform: "translateX(260%) skewX(-20deg)" } },
        pulseRing: { "0%": { boxShadow: "0 0 0 0 rgba(30,90,67,.45)" }, "100%": { boxShadow: "0 0 0 16px rgba(30,90,67,0)" } },
      },
      animation: {
        marquee: "marquee 28s linear infinite",
        shine: "shine 2.6s ease-in-out infinite",
        pulseRing: "pulseRing 1.8s ease-out infinite",
      },
    },
  },
  plugins: [],
};
export default config;
