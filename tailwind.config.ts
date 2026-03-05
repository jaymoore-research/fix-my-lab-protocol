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
        primary: {
          50: "#f0f9ff",
          100: "#e0f2fe",
          200: "#bae6fd",
          300: "#7dd3fc",
          400: "#38bdf8",
          500: "#0891b2",
          600: "#0e7490",
          700: "#155e75",
          800: "#164e63",
          900: "#134e4a",
        },
        severity: {
          error: "#ef4444",
          warning: "#f59e0b",
          info: "#3b82f6",
          pass: "#10b981",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
        serif: ["var(--font-serif)", "Georgia", "Times New Roman", "serif"],
      },
      typography: {
        protocol: {
          css: {
            "--tw-prose-body": "#334155",
            "--tw-prose-headings": "#0f172a",
            "--tw-prose-bold": "#0f172a",
            "--tw-prose-bullets": "#94a3b8",
            "--tw-prose-counters": "#64748b",
            fontFamily: "var(--font-serif), Georgia, serif",
            fontSize: "0.9375rem",
            lineHeight: "1.8",
            h1: {
              fontSize: "1.35rem",
              fontWeight: "700",
              borderBottom: "1px solid #e2e8f0",
              paddingBottom: "0.5rem",
              marginBottom: "1rem",
            },
            h2: {
              fontSize: "1.15rem",
              fontWeight: "600",
              marginTop: "1.75rem",
              marginBottom: "0.75rem",
              color: "#1e293b",
            },
            h3: {
              fontSize: "1rem",
              fontWeight: "600",
              marginTop: "1.25rem",
              marginBottom: "0.5rem",
            },
            p: { marginTop: "0.5rem", marginBottom: "0.5rem" },
            li: { marginTop: "0.25rem", marginBottom: "0.25rem" },
            "ol > li": { paddingLeft: "0.25rem" },
            strong: { fontWeight: "600" },
            table: { fontSize: "0.8125rem" },
            th: {
              backgroundColor: "#f8fafc",
              padding: "0.5rem 0.75rem",
              fontWeight: "600",
            },
            td: { padding: "0.5rem 0.75rem" },
          },
        },
      },
    },
  },
  plugins: [require("@tailwindcss/typography")],
};
export default config;
