import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          green: "#5ED84B",
          greenHover: "#4CC639",
          black: "#0A0A0A",
          card: "#141414",
          border: "#262626",
          muted: "#B3B3B3",
        },
      },
    },
  },
  plugins: [],
};

export default config;
