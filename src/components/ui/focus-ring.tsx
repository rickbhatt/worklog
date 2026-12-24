import { COLORS } from "@/theme/tokens";
import { View } from "react-native";

/** Outline width of a field, normally and while it's being typed in. */
export const FIELD_BORDER = 1.5;
export const FIELD_BORDER_FOCUSED = 2.5;

const RING = 3;
const INSET = -(FIELD_BORDER_FOCUSED + RING);

/** Yellow ring around the focused field. Render it inside the field. */
export const FocusRing = ({ radius = 14 }: { radius?: number }) => (
  <View
    pointerEvents="none"
    style={{
      position: "absolute",
      top: INSET,
      right: INSET,
      bottom: INSET,
      left: INSET,
      borderWidth: RING,
      borderColor: COLORS.accent,
      borderRadius: radius + RING,
    }}
  />
);
