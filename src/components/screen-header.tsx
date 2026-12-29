import { Icon } from "@/components/ui/icon";
import { PressableScale } from "@/components/ui/pressable";
import { useTopInset } from "@/hooks/useTopInset";
import { cn } from "@/lib/utils";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { ChevronLeft, type LucideIcon } from "lucide-react-native";
import React from "react";
import { Text, View } from "react-native";
import { ScreenHeaderProps } from "type";

/** White 44×44 icon button in a header (back, settings). */
export const HeaderButton = ({
  icon,
  label,
  onPress,
  afterPress,
}: {
  icon: LucideIcon;
  label: string;
  onPress?: () => void;
  /** Use this one to open a screen (see `PressableScale`). */
  afterPress?: () => void;
}) => (
  <PressableScale
    onPress={() => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onPress?.();
    }}
    afterPress={afterPress}
    accessibilityRole="button"
    accessibilityLabel={label}
    className="h-11 w-11 items-center justify-center rounded-[14px] border-[1.5px] border-ink bg-surface"
  >
    <Icon as={icon} size={20} strokeWidth={2.2} className="text-foreground" />
  </PressableScale>
);

/**
 * Pushed-screen header: back button, then the title, vertically centred, and
 * an optional element on the right. Leaves room for the status bar.
 */
const ScreenHeader = ({
  title,
  backButtonVisible = false,
  right,
}: ScreenHeaderProps) => {
  const router = useRouter();
  const top = useTopInset();

  return (
    <View
      className="flex-row items-center gap-3.5 px-5 pb-3"
      style={{ paddingTop: top + 16 }}
    >
      {backButtonVisible && (
        <HeaderButton
          icon={ChevronLeft}
          label="Go back"
          onPress={() => router.back()}
        />
      )}
      <Text
        numberOfLines={1}
        accessibilityRole="header"
        className={cn(
          "title-pushed min-w-0 flex-1",
          // leaves room for the button
          right && "text-[21px]",
        )}
      >
        {title}
      </Text>
      {right}
    </View>
  );
};

/** Tab-screen title: 32px title with an optional element aligned to it. */
export const TabTitle = ({
  title,
  right,
}: {
  title: string;
  right?: React.ReactNode;
}) => (
  <View className="flex-row items-center justify-between pt-3">
    <Text accessibilityRole="header" className="title-tab">
      {title}
    </Text>
    {right}
  </View>
);

export default ScreenHeader;
