import type { Config } from "tailwindcss";

const c = (v: string) => `rgb(var(--${v}) / <alpha-value>)`;

const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: c("paper"),
        bone: c("bone"),
        ink: c("ink"),
        forest: c("forest"),
        card: c("card"),
        amber: { DEFAULT: c("amber"), deep: c("amber-deep") },
        clay: c("clay"),
      },
      fontFamily: {
        display: ["var(--font-sans)", "system-ui", "sans-serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      keyframes: {
        marquee: { "0%": { transform: "translateX(0)" }, "100%": { transform: "translateX(-50%)" } },
        shine: { "0%": { transform: "translateX(-120%) skewX(-20deg)" }, "60%,100%": { transform: "translateX(260%) skewX(-20deg)" } },
        pulseRing: { "0%": { boxShadow: "0 0 0 0 rgb(var(--ink) / .4)" }, "100%": { boxShadow: "0 0 0 16px rgb(var(--ink) / 0)" } },
        rise: { "0%": { opacity: "0", transform: "translateY(22px)" }, "100%": { opacity: "1", transform: "translateY(0)" } },
        fadeIn: { "0%": { opacity: "0" }, "100%": { opacity: "1" } },
        float: { "0%,100%": { transform: "translateY(0) rotate(-2deg)" }, "50%": { transform: "translateY(-14px) rotate(2deg)" } },
        bump: { "0%": { transform: "scale(1)" }, "35%": { transform: "scale(1.5)" }, "65%": { transform: "scale(.9)" }, "100%": { transform: "scale(1)" } },
        popIn: { "0%": { transform: "scale(0)", opacity: "0" }, "70%": { transform: "scale(1.12)", opacity: "1" }, "100%": { transform: "scale(1)" } },
        draw: { "0%": { strokeDashoffset: "var(--len)" }, "100%": { strokeDashoffset: "0" } },
        confetti: {
          "0%": { transform: "translate(0,0) rotate(0) scale(1)", opacity: "1" },
          "100%": { transform: "translate(var(--x), var(--y)) rotate(var(--r)) scale(.6)", opacity: "0" },
        },
        printOut: { "0%": { clipPath: "inset(0 0 100% 0)", transform: "translateY(-12px)" }, "100%": { clipPath: "inset(0 0 0 0)", transform: "translateY(0)" } },
        ping2: { "0%": { transform: "scale(1)", opacity: ".5" }, "80%,100%": { transform: "scale(1.9)", opacity: "0" } },
        sway: { "0%,100%": { transform: "rotate(-8deg)" }, "50%": { transform: "rotate(8deg)" } },
      },
      animation: {
        marquee: "marquee 30s linear infinite",
        shine: "shine 2.6s ease-in-out infinite",
        pulseRing: "pulseRing 1.8s ease-out infinite",
        rise: "rise .8s cubic-bezier(.2,.7,.2,1) both",
        fadeIn: "fadeIn .6s ease both",
        float: "float 6s ease-in-out infinite",
        bump: "bump .5s ease",
        popIn: "popIn .55s cubic-bezier(.2,.9,.3,1.3) both",
        draw: "draw .6s ease-out both",
        confetti: "confetti 1.4s cubic-bezier(.15,.7,.3,1) both",
        printOut: "printOut 1.1s ease-out both",
        ping2: "ping2 2.2s cubic-bezier(0,0,.2,1) infinite",
        sway: "sway 2.4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
export default config;
