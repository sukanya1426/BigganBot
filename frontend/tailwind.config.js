/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}", "./public/index.html"],
  theme: {
    extend: {
      fontFamily: {
        display: ["Space Grotesk", "sans-serif"],
        mono: ["IBM Plex Mono", "monospace"]
      },
      colors: {
        midnight: "#0b1f2a",
        lagoon: "#0f3d4c",
        ember: "#ff7a59",
        pearl: "#e8f1f7",
        haze: "#b7c5d3"
      }
    }
  },
  plugins: []
};
