/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          orange: "#FF6600",
          "orange-hover": "#FF7700",
          "orange-light": "#FF8F3d",
          "orange-glow": "#FFA366",
          charcoal: "#1E293B",
          slate: "#F8FAFC",
          "slate-border": "#E2E8F0",
        }
      },
      boxShadow: {
        'glow-orange': '0 0 15px rgba(255, 102, 0, 0.15)',
        'glow-orange-lg': '0 0 25px rgba(255, 102, 0, 0.25)',
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}

