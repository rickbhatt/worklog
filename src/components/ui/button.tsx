import {
  HardPressable,
  type PressableScaleProps,
} from "@/components/ui/pressable";
import { TextClassContext } from "@/components/ui/text";
import { cn } from "@/lib/utils";
import type { ShadowLevel } from "@/theme/tokens";
import { cva } from "class-variance-authority";
import * as Haptics from "expo-haptics";
import { useCallback } from "react";

type Variant = "primary" | "secondary" | "tertiary" | "destructive";

/**
 * `default` is a full-width button; `pair` two side by side at the bottom of a
 * sheet; `dialog` the ones in dialogs; `field` next to a text field; `card` in a
 * card; `sm` in headers; `icon` / `iconField` square icon buttons.
 */
type Size =
  | "default"
  | "pair"
  | "dialog"
  | "field"
  | "card"
  | "sm"
  | "icon"
  | "iconField";

const RADIUS: Record<Size, number> = {
  default: 16,
  pair: 16,
  dialog: 15,
  field: 14,
  card: 14,
  sm: 14,
  icon: 14,
  iconField: 14,
};

const buttonVariants = cva(
  "flex-row items-center justify-center gap-2 border-ink",
  {
    variants: {
      variant: {
        /** Yellow: the main action. */
        primary: "bg-accent",
        /** Lilac: Skip, Sign out, Reset to auto. */
        secondary: "bg-lilac",
        /** White: every Cancel, and quiet icon buttons. */
        tertiary: "bg-surface",
        /** Solid red: Delete in a dialog. */
        destructive: "bg-destructive",
      },
      size: {
        default: "h-[54px] px-4",
        pair: "h-[54px] px-4",
        dialog: "h-[50px] px-3",
        field: "h-[52px] px-4",
        card: "h-12 px-4",
        sm: "h-11 px-4",
        icon: "h-11 w-11",
        iconField: "h-[52px] w-[52px]",
      },
    },
  },
);

const TEXT_SIZE: Record<Size, string> = {
  default: "text-base",
  pair: "text-base",
  dialog: "text-[15px]",
  field: "text-[15px]",
  card: "text-[15px]",
  sm: "text-sm",
  icon: "",
  iconField: "",
};

/** Outline and shadow get heavier the more the button matters. */
const getWeight = (
  variant: Variant,
  size: Size,
): { level: ShadowLevel; border: string } => {
  if (variant === "tertiary" || size === "icon" || size === "iconField") {
    return { level: "subtle", border: "border-[1.5px]" };
  }
  if (variant === "primary" && size === "default") {
    return { level: "primary", border: "border-[2.5px]" };
  }
  return { level: "bold", border: "border-2" };
};

type ButtonProps = Omit<
  PressableScaleProps,
  "children" | "onPress" | "onLongPress" | "className" | "style"
> & {
  variant?: Variant;
  size?: Size;
  /** Layout inside the parent (`flex-1`, `self-stretch`, margins). */
  className?: string;
  children?: React.ReactNode;
  onPress?: () => void;
  onLongPress?: () => void;
};

/**
 * App button: ink outline and a hard shadow it slides into when pressed, plus
 * haptics. Handlers are called without arguments: pressto reports its own
 * press-state object, not a React Native GestureResponderEvent.
 *
 * Children should use `Text` from `ui/text` so they pick up the variant's
 * text style. A full-width button leaves room for its shadow on the right.
 */
function Button({
  className,
  variant = "primary",
  size = "default",
  onPress,
  onLongPress,
  disabled,
  children,
  ...props
}: ButtonProps) {
  const isMain = variant === "primary" && size === "default";
  const { level, border } = getWeight(variant, size);

  const handlePress = useCallback(() => {
    if (disabled) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress?.();
  }, [onPress, disabled]);

  const handleLongPress = useCallback(() => {
    if (disabled) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onLongPress?.();
  }, [onLongPress, disabled]);

  return (
    <TextClassContext.Provider
      value={cn(
        "font-manrope-extrabold",
        TEXT_SIZE[size],
        variant === "destructive" ? "text-white" : "text-foreground",
      )}
    >
      <HardPressable
        level={level}
        radius={isMain ? 17 : RADIUS[size]}
        containerClassName={cn(size === "default" && "mr-1", className)}
        className={cn(
          buttonVariants({ variant, size }),
          border,
          isMain && "h-14",
        )}
        onPress={handlePress}
        onLongPress={onLongPress ? handleLongPress : undefined}
        disabled={disabled}
        {...props}
      >
        {children}
      </HardPressable>
    </TextClassContext.Provider>
  );
}

export { Button };
export type { ButtonProps };
