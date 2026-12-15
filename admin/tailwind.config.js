/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "Figtree",
          "Figtree Fallback",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "sans-serif",
        ],
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "bubble-float": {
          "0%, 100%": {
            transform: "translate(0, 0) scale(1)",
            opacity: "0.07",
          },
          "33%": {
            transform: "translate(10px, -14px) scale(1.04)",
            opacity: "0.1",
          },
          "66%": {
            transform: "translate(-8px, -8px) scale(0.97)",
            opacity: "0.05",
          },
        },
        "bubble-float-alt": {
          "0%, 100%": {
            transform: "translate(0, 0) scale(1)",
            opacity: "0.05",
          },
          "50%": {
            transform: "translate(-12px, 10px) scale(1.05)",
            opacity: "0.08",
          },
        },
        "bubble-float-slow": {
          "0%, 100%": {
            transform: "translate(0, 0) scale(1)",
            opacity: "0.04",
          },
          "40%": {
            transform: "translate(14px, -10px) scale(1.03)",
            opacity: "0.07",
          },
          "70%": {
            transform: "translate(-10px, 6px) scale(0.98)",
            opacity: "0.05",
          },
        },
      },
      animation: {
        "bubble-float": "bubble-float 9s ease-in-out infinite",
        "bubble-float-alt": "bubble-float-alt 11s ease-in-out infinite",
        "bubble-float-slow": "bubble-float-slow 14s ease-in-out infinite",
      },
      colors: {
        primaryColor: "var(--primary-color)",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        secondaryBtn: "var(--secondaryBtn-color)",
        inputBg: "var(--input-bg-color)",

        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        chart: {
          1: "hsl(var(--chart-1))",
          2: "hsl(var(--chart-2))",
          3: "hsl(var(--chart-3))",
          4: "hsl(var(--chart-4))",
          5: "hsl(var(--chart-5))",
        },
      },
    },
  },
  plugins: [
    require("tailwindcss-animate"),
    require("tailwindcss-react-aria-components"),
  ],
};
