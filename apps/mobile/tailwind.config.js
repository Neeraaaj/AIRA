module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: "#2563EB",
        surface: "#FFFFFF",
        canvas: "#F3F4F6",
        ink: { DEFAULT: "#111827", muted: "#4B5563", subtle: "#6B7280" },
        line: "#E5E7EB",
        urgency: { high: "#DC2626", medium: "#D97706", low: "#6B7280" },
      },
      borderRadius: { card: "12px", button: "10px" },
    },
  },
  plugins: [],
};