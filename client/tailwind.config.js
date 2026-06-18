/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        "blu-primary": "#0072FF",
        "blu-primary-dark": "#0050BD",
        "blu-primary-light": "#E1F1FF",
        "blu-success": "#02C82B",
        "blu-warning": "#FFCD00",
        "blu-danger": "#FF4646",
        "blu-text": "#000000",
        "blu-text-secondary": "#60686E",
        "blu-bg": "#FFFFFF",
        "blu-surface": "#F5F5F5",
        "blu-border": "#E8E8E8",
      },
      fontFamily: {
        blibli: ["Blibli", "Helvetica Neue", "Arial", "sans-serif"],
      },
      borderRadius: {
        pill: "20px",
      },
    },
  },
  plugins: [],
};
