/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Logo ke exact colors — sirf logo wordmark ke liye.
        brand: {
          dark: "#0f1f4b",
          DEFAULT: "#1257d6",
          light: "#2f86ff",
        },
        // UI palette (buttons, headings, gradients). Components me `bg-dark`,
        // `hover:bg-dark-dark`, `from-dark-dark` etc. use hote hain par ye
        // kahin define nahi the — 32 class references bilkul koi CSS generate
        // hi nahi kar rahe the (`bg-dark`/`text-dark` chupke se Bootstrap ke
        // grey vale utility pick kar lete the). Ab logo ki navy family se
        // define hain, aur Tailwind ki copy Bootstrap ke baad load hoti hai
        // isliye wahi jeetti hai.
        dark: {
          dark: "#081335",
          DEFAULT: "#0f1f4b",
          light: "#1e3a7a",
        },
      },
      keyframes: {
        // HeroSection/PopularCategories me `animate-slideInDown`, `animate-fadeInUp`
        // jaisi classes pehle se likhi hui thi par kahin define nahi thi — isliye
        // koi animation chalti hi nahi thi. Ab sab yahan define hain.
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        fadeInUp: {
          "0%": { opacity: "0", transform: "translateY(28px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        slideInDown: {
          "0%": { opacity: "0", transform: "translateY(-40px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        slideInLeft: {
          "0%": { opacity: "0", transform: "translateX(-45px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        slideInRight: {
          "0%": { opacity: "0", transform: "translateX(45px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        zoomIn: {
          "0%": { opacity: "0", transform: "scale(0.9)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
        pulseRing: {
          "0%": { boxShadow: "0 0 0 0 rgba(15,31,75,0.45)" },
          "70%": { boxShadow: "0 0 0 14px rgba(15,31,75,0)" },
          "100%": { boxShadow: "0 0 0 0 rgba(15,31,75,0)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-500px 0" },
          "100%": { backgroundPosition: "500px 0" },
        },
        gradientShift: {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
      },
      animation: {
        fadeIn: "fadeIn .6s ease-out both",
        fadeInUp: "fadeInUp .7s ease-out both",
        slideInDown: "slideInDown .8s ease-out both",
        slideInLeft: "slideInLeft .8s ease-out both",
        slideInRight: "slideInRight .8s ease-out both",
        zoomIn: "zoomIn .5s ease-out both",
        float: "float 3.5s ease-in-out infinite",
        pulseRing: "pulseRing 2s ease-out infinite",
        shimmer: "shimmer 1.4s linear infinite",
        gradientShift: "gradientShift 8s ease infinite",
      },
    },
  },
  plugins: [],
}
