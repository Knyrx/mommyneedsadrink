import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./lib/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#111827",
          accent: "#6366f1",
          soft: "#f9fafb"
        }
      },
      borderRadius: {
        xl: "1rem"
      },
      boxShadow: {
        soft: "0 20px 30px -15px rgba(0,0,0,0.15)"
      }
    }
  },
  plugins: []
};

export default config;

