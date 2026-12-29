const forest = {
  50: "#eff7f0",
  100: "#dcecdf",
  200: "#bdd8c3",
  300: "#94bca0",
  400: "#6c9e7d",
  500: "#4d8362",
  600: "#38694d",
  700: "#29553f",
  800: "#204632",
  900: "#204e43",
  950: "#102f26",
};

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],

  theme: {
    extend: {
      colors: {
        blue: forest,
        forest,
      },
    },
  },

  plugins: [],
};