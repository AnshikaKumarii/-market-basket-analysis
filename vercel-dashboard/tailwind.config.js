/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        navy: {
          50: "#eef4fb",
          100: "#d6e4f4",
          200: "#adc8e8",
          600: "#1f4e79",
          700: "#173c5e",
          800: "#0f2942",
          900: "#0a1c2e",
        },
        skyaccent: {
          100: "#e0f2fe",
          500: "#2e86ab",
          600: "#1d6fa5",
        },
      },
    },
  },
  plugins: [],
};
