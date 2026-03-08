/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: "#4A90D9",
        "primary-light": "#E8F1FB",
        "primary-dark": "#3A72AD",
        background: "#F8FAFE",
        card: "#FFFFFF",
      },
    },
  },
  plugins: [],
};
