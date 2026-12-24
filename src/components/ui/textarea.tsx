import { cn } from "@/lib/utils";
import {
  FIELD_BORDER,
  FIELD_BORDER_FOCUSED,
  FocusRing,
} from "@/components/ui/focus-ring";
import { COLORS } from "@/theme/tokens";
import { useState } from "react";
import {
  Platform,
  TextInput,
  View,
  type TextInputProps,
} from "react-native";

/**
 * Multi-line field. The background, border and padding live on a wrapper View
 * (like `Input`): on Android, redrawing a TextInput's own background resets
 * its padding.
 */
function Textarea({
  className,
  multiline = true,
  numberOfLines = Platform.select({ web: 2, native: 8 }), // On web, numberOfLines also determines initial height. On native, it determines the maximum height.
  style,
  onFocus,
  onBlur,
  ...props
}: TextInputProps & React.RefAttributes<TextInput>) {
  const [focused, setFocused] = useState(false);
  const border = focused ? FIELD_BORDER_FOCUSED : FIELD_BORDER;

  return (
    <View
      className={cn(
        "min-h-[74px] w-full rounded-[14px] border-ink bg-surface",
        props.editable === false && "opacity-60",
      )}
      style={{
        borderWidth: border,
        paddingHorizontal: 15.5 - border,
        paddingVertical: 13.5 - border,
      }}
    >
      {focused && <FocusRing />}
      <TextInput
        className={cn(
          "flex-1 p-0 font-manrope-semibold text-[15px] leading-[22px] text-foreground",
          className,
        )}
        style={style}
        placeholderTextColor={COLORS.placeholder}
        selectionColor={COLORS.accent}
        cursorColor={COLORS.ink}
        multiline={multiline}
        numberOfLines={numberOfLines}
        textAlignVertical="top"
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
    </View>
  );
}

export { Textarea };
