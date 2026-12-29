import { Icon } from "@/components/ui/icon";
import { PressableScale } from "@/components/ui/pressable";
import { cn } from "@/lib/utils";
import * as Haptics from "expo-haptics";
import { Check } from "lucide-react-native";
import React from "react";
import { Text } from "react-native";

/** Multi-select chip, 44px tall and fully rounded. */
export const ToggleChip = ({
  label,
  selected,
  onToggle,
}: {
  label: string;
  selected: boolean;
  onToggle: () => void;
}) => (
  <PressableScale
    onPress={() => {
      Haptics.selectionAsync();
      onToggle();
    }}
    accessibilityRole="checkbox"
    accessibilityState={{ checked: selected }}
    accessibilityLabel={label}
    className={cn(
      "h-11 flex-row items-center gap-1.5 rounded-full border-[1.5px] border-ink px-[15px]",
      selected ? "bg-accent-soft" : "bg-surface",
    )}
  >
    {selected && (
      <Icon as={Check} size={16} strokeWidth={2.8} className="text-foreground" />
    )}
    <Text
      numberOfLines={1}
      textBreakStrategy="simple"
      className={cn(
        "text-sm text-foreground",
        selected ? "font-manrope-extrabold" : "font-manrope-bold",
      )}
    >
      {label}
    </Text>
  </PressableScale>
);
