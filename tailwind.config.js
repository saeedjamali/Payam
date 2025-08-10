/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: "#eff6ff",
          100: "#dbeafe",
          500: "#3b82f6",
          600: "#2563eb",
          700: "#1d4ed8",
          900: "#1e3a8a",
        },
      },
      fontFamily: {
        vazir: ["Vazir", "Shabnam", "Tahoma", "sans-serif"],
        shabnam: ["Shabnam", "Samim", "Tahoma", "Arial", "sans-serif"],
        samim: ["Samim", "Shabnam", "Tahoma", "sans-serif"],
        title: ["Vazir", "Shabnam", "Tahoma", "sans-serif"],
        body: ["Shabnam", "Samim", "Tahoma", "Arial", "sans-serif"],
        button: ["Vazir", "Shabnam", "Tahoma", "sans-serif"],
      },
    },
  },
  plugins: [],
};
