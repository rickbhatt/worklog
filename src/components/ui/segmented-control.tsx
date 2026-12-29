import { PressableScale } from "@/components/ui/pressable";
import { cn } from "@/lib/utils";
import * as Haptics from "expo-haptics";
import React from "react";
import { Text, View } from "react-native";

type Option<T extends string> = { label: string; value: T };

/**
 * Switch between a few options in a white, outlined container. The selected
 * option is yellow with its own outline.
 */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  className,
}: {
  options: readonly Option<T>[];
  value: T | null | undefined;
  onChange: (value: T) => void;
  className?: string;
}) {
  return (
    <View
      accessibilityRole="radiogroup"
      className={cn(
        "h-[52px] flex-row gap-1 rounded-2xl border-[1.5px] border-ink bg-surface p-[3.5px]",
        className,
      )}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <PressableScale
            key={option.value}
            onPress={() => {
              if (selected) return;
              Haptics.selectionAsync();
              onChange(option.value);
            }}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            hitSlop={{ top: 5, bottom: 5 }}
            className={cn(
              "h-[42px] flex-1 items-center justify-center rounded-xl border-[1.5px]",
              selected ? "border-ink bg-accent" : "border-transparent",
            )}
          >
            <Text
              numberOfLines={1}
              textBreakStrategy="simple"
              className={cn(
                "font-manrope-extrabold text-sm",
                selected ? "text-foreground" : "text-muted",
              )}
            >
              {option.label}
            </Text>
          </PressableScale>
        );
      })}
    </View>
  );
}
