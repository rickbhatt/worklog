import {
  COLORS,
  SHADOW_OFFSET,
  type ShadowLevel,
} from "@/theme/tokens";
import { cn } from "@/lib/utils";
import { cssInterop } from "nativewind";
import {
  createAnimatedPressable,
  PressableScale as PresstoPressableScale,
  PressablesConfig,
  type CustomPressableProps,
} from "pressto";
import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";

/**
 * Pressto's scale pressable, made styleable with NativeWind `className`.
 *
 * Use this (or `Button`) for anything tappable instead of React Native's
 * `Pressable`, so every touch target shares pressto's scale feedback.
 */
const PressableScale = cssInterop(PresstoPressableScale, {
  className: "style",
});

type PressableScaleProps = CustomPressableProps & { className?: string };

const PressableShift = cssInterop(
  createAnimatedPressable<{ offset: number }>((progress, { metadata }) => {
    "worklet";
    const moved = metadata.offset * progress;
    return { transform: [{ translateX: moved }, { translateY: moved }] };
  }),
  { className: "style" },
);

const PRESS_MS = 90;

type HardPressableProps = Omit<PressableScaleProps, "metadata"> & {
  level: ShadowLevel;
  /** Corner radius of the surface; the shadow needs the same one. */
  radius: number;
  /** Layout of the whole thing inside its parent (flex, margins, position). */
  containerClassName?: string;
  containerStyle?: React.ComponentProps<typeof View>["style"];
};

/**
 * A pressable with a hard offset shadow; a press slides the surface into it.
 *
 * The shadow is its own rounded View behind the surface: set on the pressable
 * itself, Android draws it with square corners. Disabled ones lose the shadow.
 * `className` styles the surface, which fills the container's width.
 */
function HardPressable({
  level,
  radius,
  className,
  containerClassName,
  containerStyle,
  disabled,
  style,
  ...props
}: HardPressableProps) {
  const offset = SHADOW_OFFSET[level];

  return (
    <View
      className={cn(disabled && "opacity-50", containerClassName)}
      style={containerStyle}
    >
      {!disabled && (
        <View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            {
              backgroundColor: COLORS.ink,
              borderRadius: radius,
              transform: [{ translateX: offset }, { translateY: offset }],
            },
          ]}
        />
      )}
      <PressableShift
        animationType="timing"
        animationConfig={{ duration: PRESS_MS }}
        metadata={{ offset }}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityState={{ disabled: !!disabled }}
        className={className}
        style={[{ borderRadius: radius }, style]}
        {...props}
      />
    </View>
  );
}

/**
 * App-wide pressto defaults. Mounted once in the root layout, inside
 * GestureHandlerRootView.
 */
function PressableProvider({ children }: { children: ReactNode }) {
  return (
    <PressablesConfig
      animationType="timing"
      config={{ minScale: 0.95 }}
      // RNGH's BaseButton shows an Android ripple by default; the scale is the
      // only press feedback we want.
      defaultProps={{ rippleColor: "transparent" }}
    >
      {children}
    </PressablesConfig>
  );
}

export { HardPressable, PressableProvider, PressableScale };
export type { PressableScaleProps };
