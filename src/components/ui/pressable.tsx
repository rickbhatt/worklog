import {
  COLORS,
  SHADOW_OFFSET,
  type ShadowLevel,
} from "@/theme/tokens";
import { cn } from "@/lib/utils";
import { cssInterop } from "nativewind";
import {
  createAnimatedPressable,
  PressablesConfig,
  type CustomPressableProps,
} from "pressto";
import { useRef, type ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import {
  interpolate,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

/** How long a surface takes to go down. */
const PRESS_MS = 90;

/** The scale springs back; the hard-shadow slide returns as fast as it went. */
const RELEASE_SPRING = { mass: 1, damping: 30, stiffness: 200 };

type Release = "spring" | "timing";

type PressHandlers = Pick<
  CustomPressableProps,
  "onPress" | "onPressIn" | "onPressOut"
>;

/**
 * Press progress (0 idle, 1 pressed) that a quick tap always plays in full.
 *
 * Pressto's own progress turns back the moment the finger lifts, so a short tap
 * barely moves. Here a tap finishes going down first. A touch that turns into a
 * scroll isn't a tap, so it still goes straight back.
 */
const usePressProgress = (
  release: Release,
  { onPress, onPressIn, onPressOut }: PressHandlers,
  afterPress?: () => void,
) => {
  const press = useSharedValue(0);
  const pressedAt = useRef(0);
  const tapped = useRef(false);

  const goBack = (onDone?: () => void) => {
    // Called by the animation itself: a JS timer can run out while the UI thread
    // is still behind, and whatever it starts then cuts the press off.
    const onEnd = onDone
      ? (finished?: boolean) => {
          "worklet";
          if (finished) scheduleOnRN(onDone);
        }
      : undefined;
    // The spring's long tail would keep `onDone` waiting.
    return release === "spring" && !onDone
      ? withSpring(0, RELEASE_SPRING)
      : withTiming(0, { duration: PRESS_MS }, onEnd);
  };

  const handlers: Required<PressHandlers> = {
    onPressIn: (options) => {
      tapped.current = false;
      pressedAt.current = Date.now();
      press.set(withTiming(1, { duration: PRESS_MS }));
      onPressIn?.(options);
    },
    onPress: (options) => {
      tapped.current = true;
      const remaining = Math.max(
        0,
        PRESS_MS - (Date.now() - pressedAt.current),
      );
      press.set(
        withSequence(
          withTiming(1, { duration: remaining }),
          goBack(afterPress),
        ),
      );
      onPress?.(options);
    },
    onPressOut: (options) => {
      // After a tap, onPress already plays the way back.
      if (!tapped.current) press.set(goBack());
      onPressOut?.(options);
    },
  };

  return { press, handlers };
};

const AnimatedScale = cssInterop(
  createAnimatedPressable<{ press: SharedValue<number> }>(
    (_, { metadata, config }) => {
      "worklet";
      return {
        transform: [
          {
            scale: interpolate(
              metadata.press.get(),
              [0, 1],
              [config.baseScale, config.minScale],
            ),
          },
        ],
      };
    },
  ),
  { className: "style" },
);

type PressableScaleProps = Omit<CustomPressableProps, "metadata"> & {
  className?: string;
  /**
   * Runs once a tap's press animation has played. Use it instead of `onPress`
   * to open a heavy screen: mounting one blocks the UI and cuts the press off.
   */
  afterPress?: () => void;
};

/**
 * Pressto pressable that scales down when pressed, styleable with NativeWind
 * `className`.
 *
 * Use this (or `Button`) for anything tappable instead of React Native's
 * `Pressable`, so every touch target shares the same press feedback.
 */
function PressableScale({
  onPress,
  onPressIn,
  onPressOut,
  afterPress,
  ...props
}: PressableScaleProps) {
  const { press, handlers } = usePressProgress(
    "spring",
    { onPress, onPressIn, onPressOut },
    afterPress,
  );

  return <AnimatedScale {...props} {...handlers} metadata={{ press }} />;
}

const PressableShift = cssInterop(
  createAnimatedPressable<{ offset: number; press: SharedValue<number> }>(
    (_, { metadata }) => {
      "worklet";
      const moved = metadata.offset * metadata.press.get();
      return { transform: [{ translateX: moved }, { translateY: moved }] };
    },
  ),
  { className: "style" },
);

type HardPressableProps = PressableScaleProps & {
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
  onPress,
  onPressIn,
  onPressOut,
  afterPress,
  ...props
}: HardPressableProps) {
  const offset = SHADOW_OFFSET[level];
  const { press, handlers } = usePressProgress(
    "timing",
    { onPress, onPressIn, onPressOut },
    afterPress,
  );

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
        disabled={disabled}
        accessibilityRole="button"
        accessibilityState={{ disabled: !!disabled }}
        className={className}
        style={[{ borderRadius: radius }, style]}
        {...props}
        {...handlers}
        metadata={{ offset, press }}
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
      config={{ minScale: 0.96 }}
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
