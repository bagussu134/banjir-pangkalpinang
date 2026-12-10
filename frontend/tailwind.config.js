/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        leaf: "#35C6D8",
        sage: "#087EAD",
        bark: "#7DD3FC",
        cream: "#0B1729",
        ink: "#EAF2FA",

        navy: "#101E35",
        ocean: "#087EAD",
        cyan: "#35C6D8",
        panel: "#172A43",
        muted: "#91A7BD",
      },
      fontFamily: {
        sans: ["DM Sans", "sans-serif"],
        serif: ["Playfair Display", "serif"],
      },
      boxShadow: {
        soft: "0 14px 40px rgba(0, 0, 0, .25)",
        glow: "0 0 20px rgba(53, 198, 216, .15)",
      },
    },
  },
  plugins: [],
};