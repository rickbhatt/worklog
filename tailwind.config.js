const { hairlineWidth } = require("nativewind/theme");
const { COLORS } = require("./src/theme/colors");

/** @type {import('tailwindcss').Config} */
module.exports = {
  // NOTE: Update this to include the paths to all files that contain Nativewind classes.
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      // Values live in src/theme/colors.js; don't repeat them here.
      colors: {
        background: COLORS.bg,
        surface: COLORS.surface,
        ink: COLORS.ink,
        foreground: COLORS.ink,
        muted: COLORS.muted,
        placeholder: COLORS.placeholder,
        line: COLORS.line,
        accent: COLORS.accent,
        "accent-soft": COLORS.accentSoft,
        lilac: COLORS.lilac,
        violet: COLORS.violet,
        sml: COLORS.sml,
        mnl: COLORS.mnl,
        success: COLORS.success,
        warning: COLORS.warning,
        neutral: COLORS.neutral,
        destructive: COLORS.destructive,
        "snack-success": COLORS.snackSuccess,
        "snack-success-soft": COLORS.snackSuccessSoft,
        "snack-error": COLORS.snackError,
        "snack-error-soft": COLORS.snackErrorSoft,
        "snack-info": COLORS.snackInfo,
        "snack-info-soft": COLORS.snackInfoSoft,
      },
      fontFamily: {
        "manrope-medium": ["Manrope_500Medium"],
        "manrope-semibold": ["Manrope_600SemiBold"],
        "manrope-bold": ["Manrope_700Bold"],
        "manrope-extrabold": ["Manrope_800ExtraBold"],
      },
      borderWidth: {
        hairline: hairlineWidth(),
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  future: {
    hoverOnlyWhenSupported: true,
  },
  plugins: [require("tailwindcss-animate")],
};
