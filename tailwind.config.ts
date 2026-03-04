import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        cream: "var(--cream)",
        clay: "var(--clay)",
        dark: "var(--dark)",
        sand: "var(--sand)"
      },
      boxShadow: {
        soft: "0 12px 40px -16px rgba(26, 22, 20, 0.2)"
      }
    }
  },
  plugins: []
};

export default config;
