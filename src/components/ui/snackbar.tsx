import { useFormFooterTop } from "@/components/form-footer";
import { TAB_BAR_HEIGHT, useTabBarBottom } from "@/components/tab-bar";
import { Icon } from "@/components/ui/icon";
import {
  hideSnackbar,
  type SnackbarData,
  type SnackbarType,
  useSnackbar,
} from "@/lib/snackbar";
import { cn } from "@/lib/utils";
import { useSegments } from "expo-router";
import {
  Check,
  CircleAlert,
  Info,
  type LucideIcon,
} from "lucide-react-native";
import { useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useKeyboardState } from "react-native-keyboard-controller";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const DURATION_MS = 5000;
const FADE_MS = 180;
/** How far it slides while fading in and out. */
const SLIDE = 25;
const GAP = 12;

const TYPES: Record<
  SnackbarType,
  { icon: LucideIcon; badge: string; fill: string }
> = {
  success: {
    icon: Check,
    badge: "bg-snack-success",
    fill: "bg-snack-success-soft",
  },
  error: {
    icon: CircleAlert,
    badge: "bg-snack-error",
    fill: "bg-snack-error-soft",
  },
  info: { icon: Info, badge: "bg-snack-info", fill: "bg-snack-info-soft" },
};

/** Keeps the snackbar clear of the tab bar, a form's save button and the keyboard. */
const useBottomOffset = () => {
  const { bottom } = useSafeAreaInsets();
  const tabBarBottom = useTabBarBottom();
  const formFooterTop = useFormFooterTop();
  const [root] = useSegments();
  const keyboard = useKeyboardState();

  const keyboardHeight = keyboard.isVisible ? keyboard.height : 0;
  if (root === "work-log") return keyboardHeight + formFooterTop + GAP;
  if (keyboardHeight) return keyboardHeight + GAP;
  if (root === "(tabs)") return tabBarBottom + TAB_BAR_HEIGHT + GAP;
  return bottom + 16;
};

/**
 * Shows the current snackbar for 5 seconds or until tapped. Mount once.
 *
 * It stays mounted while it fades out and a timer then removes it. Reanimated's
 * `exiting` could leave a dead copy on screen when a screen or the keyboard
 * moved at the same moment.
 */
export const SnackbarHost = () => {
  const current = useSnackbar();
  const [shown, setShown] = useState(current);

  if (current && current !== shown) setShown(current);

  useEffect(() => {
    if (!current) {
      const timer = setTimeout(() => setShown(null), FADE_MS);
      return () => clearTimeout(timer);
    }
    const timer = setTimeout(() => hideSnackbar(current.id), DURATION_MS);
    return () => clearTimeout(timer);
  }, [current]);

  if (!shown) return null;

  return <Snackbar key={shown.id} data={shown} leaving={!current} />;
};

const Snackbar = ({
  data,
  leaving,
}: {
  data: SnackbarData;
  leaving: boolean;
}) => {
  const offset = useBottomOffset();
  const visible = useSharedValue(0);

  useEffect(() => {
    visible.set(withTiming(leaving ? 0 : 1, { duration: FADE_MS }));
  }, [leaving, visible]);

  const fadeStyle = useAnimatedStyle(() => ({
    opacity: visible.get(),
    transform: [{ translateY: (1 - visible.get()) * SLIDE }],
  }));

  const { icon, badge, fill } = TYPES[data.type];

  return (
    <Animated.View
      pointerEvents={leaving ? "none" : "box-none"}
      className="absolute left-3 right-3"
      style={[{ bottom: offset }, fadeStyle]}
    >
      <Pressable
        onPress={() => hideSnackbar(data.id)}
        accessibilityRole="alert"
        accessibilityLiveRegion={
          data.type === "error" ? "assertive" : "polite"
        }
        className={cn(
          "min-h-16 flex-row items-center gap-3 rounded-2xl border-[1.5px] border-ink p-3",
          fill,
        )}
      >
        <View
          className={cn(
            "h-8 w-8 items-center justify-center rounded-[10px] border-[1.5px] border-ink",
            badge,
          )}
        >
          <Icon as={icon} size={18} strokeWidth={2.4} className="text-white" />
        </View>
        <Text className="min-w-0 flex-1 font-manrope-extrabold text-[15px] leading-5 text-foreground">
          {data.message}
        </Text>
      </Pressable>
    </Animated.View>
  );
};
