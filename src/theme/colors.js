/**
 * The app's colours: the one place they are written down.
 *
 * Plain CommonJS so that tailwind.config.js, app.config.ts and the config
 * plugins can load it as well as the app (which reads it through tokens.ts).
 */
const COLORS = {
  /** Screen and sheet background */
  bg: "#FAF6EE",
  /** Cards, fields, tertiary buttons */
  surface: "#FFFFFF",
  /** Text, outlines and hard shadows */
  ink: "#111214",
  /** Secondary text */
  muted: "#2B2925",
  placeholder: "#6F6A5E",
  /** Hairline between rows */
  line: "#E9E2D3",

  /** Yellow: main action, current selection. Text on it is ink. */
  accent: "#FFD23F",
  /** Pale yellow: active tab, notes, small icon buttons */
  accentSoft: "#FFF1B8",
  /** Secondary button */
  lilac: "#DDD3FF",
  /** CTR and target tiles; icons on it are white */
  violet: "#6B46E5",
  sml: "#F26B2A",
  mnl: "#38B6F0",

  /** Daily % at 100 or more; attendance */
  success: "#3DD68C",
  /** Daily % from 80 to 99.99 */
  warning: "#F2B705",
  /** Daily % below 80 */
  neutral: "#EFE9DC",
  /** Chart bars other than the selected month */
  bar: "#A5C9F6",
  destructive: "#B02E2E",

  /** Behind sheets and dialogs */
  backdrop: "rgba(17,18,20,0.5)",
  /** Shadow straight down from floating menus */
  menuShadow: "rgba(17,18,20,0.22)",

  /** Snackbar badge and fill, per type */
  snackSuccess: "#12805C",
  snackSuccessSoft: "#DDF3E8",
  snackError: "#B02E2E",
  snackErrorSoft: "#FCE6E6",
  snackInfo: "#2F6FE4",
  snackInfoSoft: "#E3ECFF",
};

module.exports = { COLORS };
