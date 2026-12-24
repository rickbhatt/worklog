import { useFormFooterTop } from "@/components/form-footer";
import { TAB_BAR_HEIGHT, useTabBarBottom } from "@/components/tab-bar";
import { Icon } from "@/components/ui/icon";
import {
  hideSnackbar,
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
import { useEffect } from "react";
import { Pressable, Text, View } from "react-native";
import { useKeyboardState } from "react-native-keyboard-controller";
import Animated, { FadeInDown, FadeOutDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const DURATION_MS = 5000;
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

/** Shows the current snackbar for 5 seconds or until tapped. Mount once. */
export const SnackbarHost = () => {
  const current = useSnackbar();
  const offset = useBottomOffset();

  useEffect(() => {
    if (!current) return;
    const timer = setTimeout(() => hideSnackbar(current.id), DURATION_MS);
    return () => clearTimeout(timer);
  }, [current]);

  if (!current) return null;

  const { icon, badge, fill } = TYPES[current.type];

  return (
    <Animated.View
      key={current.id}
      entering={FadeInDown.duration(180)}
      exiting={FadeOutDown.duration(180)}
      pointerEvents="box-none"
      className="absolute left-3 right-3"
      style={{ bottom: offset }}
    >
      <Pressable
        onPress={() => hideSnackbar(current.id)}
        accessibilityRole="alert"
        accessibilityLiveRegion={
          current.type === "error" ? "assertive" : "polite"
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
          {current.message}
        </Text>
      </Pressable>
    </Animated.View>
  );
};
