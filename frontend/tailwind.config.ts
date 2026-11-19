import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Human-Crafted Kinetic Engineering Canvas
        canvas: {
          DEFAULT: "#08090C",
          subtle: "#0D0F14",
          card: "#12151D",
          float: "#181C26",
          border: "rgba(255, 255, 255, 0.08)",
          hairline: "rgba(255, 255, 255, 0.14)",
        },
        // Signature Electric Volt / Chartreuse
        volt: {
          DEFAULT: "#C4F82A",
          hover: "#B0E21D",
          dark: "#8FB812",
          glow: "rgba(196, 248, 42, 0.25)",
          dim: "rgba(196, 248, 42, 0.08)",
          border: "rgba(196, 248, 42, 0.3)",
        },
        editorial: {
          white: "#F8FAFC",
          muted: "#94A3B8",
          dim: "#64748B",
          dark: "#334155",
        },
        combat: {
          easy: "#10B981",
          medium: "#F59E0B",
          hard: "#F43F5E",
          cyan: "#38BDF8",
        },
        // Backward-compatible tokens mapped to refined engineering tones
        background: "#08090C",
        surface: {
          DEFAULT: "#0D0F14",
          hover: "#141721",
          card: "#12151D",
          dark: "#06070A",
          border: "rgba(255, 255, 255, 0.08)",
        },
        nexus: {
          purple: "#C4F82A", // Remap hero purple to electric volt
          purpleGlow: "#C4F82A",
          blue: "#38BDF8",
          cyan: "#2DD4BF",
          green: "#10B981",
          red: "#F43F5E",
          amber: "#F59E0B",
          dark: "#08090C",
          muted: "#94A3B8",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "system-ui", "-apple-system", "sans-serif"],
        display: ["var(--font-space)", "Space Grotesk", "sans-serif"],
        mono: ["var(--font-jetbrains)", "JetBrains Mono", "monospace"],
      },
      boxShadow: {
        "volt": "0 0 30px -5px rgba(196, 248, 42, 0.3)",
        "volt-sm": "0 0 15px -3px rgba(196, 248, 42, 0.2)",
        "hairline": "0 0 0 1px rgba(255, 255, 255, 0.08)",
        "subtle": "0 20px 40px -15px rgba(0, 0, 0, 0.7)",
      },
      animation: {
        "marquee": "marquee 35s linear infinite",
        "marquee-reverse": "marquee-reverse 35s linear infinite",
        "pulse-subtle": "pulseSubtle 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "radar": "radarSweep 5s linear infinite",
        "float-gentle": "floatGentle 6s ease-in-out infinite",
      },
      keyframes: {
        marquee: {
          "0%": { transform: "translateX(0%)" },
          "100%": { transform: "translateX(-50%)" },
        },
        "marquee-reverse": {
          "0%": { transform: "translateX(-50%)" },
          "100%": { transform: "translateX(0%)" },
        },
        pulseSubtle: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.6" },
        },
        radarSweep: {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
        floatGentle: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-6px)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
