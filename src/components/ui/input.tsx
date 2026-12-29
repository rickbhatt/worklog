import { cn } from "@/lib/utils";
import {
  FIELD_BORDER,
  FIELD_BORDER_FOCUSED,
  FocusRing,
} from "@/components/ui/focus-ring";
import { COLORS } from "@/theme/tokens";
import { useState } from "react";
import { Text, TextInput, View, type TextInputProps } from "react-native";

type InputProps = TextInputProps &
  React.RefAttributes<TextInput> & {
    /** Muted unit shown inside the field, e.g. "pages" or "min". */
    suffix?: string;
    /** Element rendered at the left edge inside the field (e.g. an icon). */
    left?: React.ReactNode;
    /** Element rendered at the right edge inside the field (e.g. a QR button). */
    right?: React.ReactNode;
    /** Corner radius, 14 unless set. */
    radius?: number;
    containerClassName?: string;
    /** Swap the TextInput, e.g. BottomSheetTextInput inside a bottom sheet. */
    as?: React.ComponentType<TextInputProps>;
  };

/**
 * Text field: 52px, white, ink outline. While focused the outline is heavier
 * with a yellow ring. Prefix/suffix/right slots sit inside the field.
 */
function Input({
  className,
  containerClassName,
  suffix,
  left,
  right,
  radius = 14,
  editable,
  onFocus,
  onBlur,
  style,
  as: InputComponent = TextInput,
  ...props
}: InputProps) {
  const [focused, setFocused] = useState(false);
  const border = focused ? FIELD_BORDER_FOCUSED : FIELD_BORDER;

  return (
    <View
      className={cn(
        "h-[52px] flex-row items-center gap-2 border-ink bg-surface",
        editable === false && "opacity-60",
        containerClassName,
      )}
      style={{
        borderRadius: radius,
        borderWidth: border,
        // measured from the outer edge, so the text doesn't move on focus
        paddingLeft: 15.5 - border,
        paddingRight: (right ? 6.5 : 15.5) - border,
      }}
    >
      {focused && <FocusRing radius={radius} />}
      {left}
      <InputComponent
        className={cn(
          "h-full min-w-0 flex-1 px-0 py-0 font-manrope-bold text-base text-foreground",
          className,
        )}
        placeholderTextColor={COLORS.placeholder}
        selectionColor={COLORS.accent}
        cursorColor={COLORS.ink}
        editable={editable}
        style={style}
        {...props}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
      />
      {suffix ? (
        <Text className="caption">{suffix}</Text>
      ) : null}
      {right}
    </View>
  );
}

export { Input };
export type { InputProps };
