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
        game: {
          bg: "#0a0a0f",
          surface: "#12121e",
          card: "#1a1a2e",
          border: "#2a2a4a",
          purple: "#9b59b6",
          "purple-light": "#be7fe8",
          gold: "#f39c12",
          "gold-light": "#f5c842",
          cyan: "#00d4ff",
          green: "#2ecc71",
          red: "#e74c3c",
          text: "#e0e0e0",
          muted: "#8888aa",
        },
      },
      fontFamily: {
        game: ["'Cinzel'", "serif"],
        body: ["'Rajdhani'", "sans-serif"],
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "game-hero":
          "linear-gradient(135deg, #0a0a0f 0%, #1a0a2e 50%, #0a0a1f 100%)",
        "card-glow":
          "linear-gradient(135deg, #1a1a2e 0%, #1e1a3a 100%)",
      },
      boxShadow: {
        "glow-purple": "0 0 20px rgba(155, 89, 182, 0.4)",
        "glow-gold": "0 0 20px rgba(243, 156, 18, 0.4)",
        "glow-cyan": "0 0 20px rgba(0, 212, 255, 0.4)",
        "card": "0 4px 24px rgba(0, 0, 0, 0.6)",
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "glow": "glow 2s ease-in-out infinite alternate",
        "float": "float 3s ease-in-out infinite",
      },
      keyframes: {
        glow: {
          "0%": { boxShadow: "0 0 5px rgba(155, 89, 182, 0.3)" },
          "100%": { boxShadow: "0 0 20px rgba(155, 89, 182, 0.8)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
