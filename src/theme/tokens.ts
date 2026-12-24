/**
 * Soft neo-brutalism design tokens: pastel and bright fills, ink outlines and
 * hard (unblurred) offset shadows.
 *
 * Prefer the Tailwind classes (`bg-surface`, `text-muted`, `border-ink`, …).
 * Import from here for props that can't take a class: icon colours, shadows,
 * charts, bottom-sheet styles.
 */
import { COLORS } from "./colors";

export { COLORS };

/** Hard shadow offset in px, by how much the element matters. */
export const SHADOW_OFFSET = {
  /** Tertiary and icon buttons */
  subtle: 2,
  /** Secondary, delete and compact yellow buttons, raised cards */
  bold: 3,
  /** Full-width yellow buttons, tab bar */
  primary: 4,
  /** Dialogs, hero cards */
  dialog: 5,
} as const;

export type ShadowLevel = keyof typeof SHADOW_OFFSET;

/** `boxShadow` for a static surface. Pressables use `HardPressable` instead. */
export const hardShadow = (level: ShadowLevel) =>
  `${SHADOW_OFFSET[level]}px ${SHADOW_OFFSET[level]}px 0px 0px ${COLORS.ink}`;

/** Font family names registered with expo-font in the root layout. */
export const FONTS = {
  medium: "Manrope_500Medium",
  semibold: "Manrope_600SemiBold",
  bold: "Manrope_700Bold",
  extrabold: "Manrope_800ExtraBold",
} as const;

export type DailyStatus = "success" | "warning" | "neutral";

/** Daily % of target → status colour (≥100 success, 80–99.99 warning, else neutral). */
export const getDailyStatus = (percent: number): DailyStatus =>
  percent >= 100 ? "success" : percent >= 80 ? "warning" : "neutral";
