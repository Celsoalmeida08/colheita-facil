import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          green: "#059669",
          "green-dark": "#047857",
          "green-light": "#D1FAE5",
          orange: "#EA580C",
          "orange-dark": "#C2410C",
          bg: "#FAFAF7",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
