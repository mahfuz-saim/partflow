/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: "#12243A",
        "navy-2": "#1B3A57",
        cream: "#F6F1E8",
        sand: "#EBE4D6",
        ink: "#1C1C1C",
        muted: "#5A6773",
        rust: "#C44E24",
        "rust-2": "#A03D1A",
        gold: "#D4A03C",
        green: "#2F6F4E",
        red: "#B42318"
      },
      fontFamily: {
        sans: [
          "ui-sans-serif",
          "system-ui",
          "Segoe UI",
          "Helvetica",
          "Arial",
          "sans-serif"
        ]
      }
    }
  },
  plugins: []
};
