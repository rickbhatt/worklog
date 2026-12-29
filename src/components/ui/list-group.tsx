import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { PressableScale } from "@/components/ui/pressable";
import { cn } from "@/lib/utils";
import { hardShadow } from "@/theme/tokens";
import * as Haptics from "expo-haptics";
import { ChevronRight, type LucideIcon } from "lucide-react-native";
import React from "react";
import { Text, View } from "react-native";

export type TileTone = "sml" | "mnl" | "violet" | "warning" | "success";

const TILE_TONES: Record<TileTone, string> = {
  sml: "bg-sml",
  mnl: "bg-mnl",
  violet: "bg-violet",
  warning: "bg-warning",
  success: "bg-success",
};

/** Bright rounded square holding an icon. `lg` is the one on status screens. */
export const IconTile = ({
  icon,
  tone,
  size = "sm",
}: {
  icon: LucideIcon;
  tone: TileTone;
  size?: "sm" | "lg";
}) => (
  <View
    className={cn(
      "items-center justify-center border-ink",
      size === "lg"
        ? "h-[76px] w-[76px] rounded-[24px] border-2"
        : "h-10 w-10 rounded-[13px] border-[1.5px]",
      TILE_TONES[tone],
    )}
    style={size === "lg" && { boxShadow: hardShadow("bold") }}
  >
    <Icon
      as={icon}
      size={size === "lg" ? 36 : 19}
      strokeWidth={2}
      className={tone === "violet" ? "text-white" : "text-foreground"}
    />
  </View>
);

/** Small heading above a group ("Account & backup", "Previous", …). */
export const SectionCaption = ({ children }: { children: React.ReactNode }) => (
  <Text
    accessibilityRole="header"
    className="px-1 font-manrope-extrabold text-sm text-foreground"
  >
    {children}
  </Text>
);

/** One card holding rows separated by hairlines. */
export const ListGroup = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => {
  const rows = React.Children.toArray(children).filter(Boolean);
  return (
    <Card className={cn("overflow-hidden", className)}>
      {rows.map((row, index) => (
        <View
          key={index}
          className={index > 0 ? "border-t-[1.5px] border-line" : undefined}
        >
          {row}
        </View>
      ))}
    </Card>
  );
};

/** Chevron at the end of a tappable row. */
export const RowChevron = () => (
  <Icon
    as={ChevronRight}
    size={16}
    strokeWidth={2.4}
    className="text-foreground"
  />
);

/** Row with icon tile, title, subtitle and chevron. Pressing it opens a screen. */
export const ListRow = ({
  icon,
  tone,
  title,
  subtitle,
  onPress,
}: {
  icon: LucideIcon;
  tone: TileTone;
  title: string;
  subtitle?: string;
  onPress?: () => void;
}) => (
  <PressableScale
    onPress={() => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }}
    afterPress={onPress}
    accessibilityRole="button"
    accessibilityLabel={title}
    className="min-h-[70px] flex-row items-center gap-3 px-3.5 py-3"
  >
    <IconTile icon={icon} tone={tone} />
    <View className="min-w-0 flex-1 gap-0.5">
      <Text className="font-manrope-bold text-[15px] text-foreground">
        {title}
      </Text>
      {subtitle ? (
        <Text numberOfLines={1} className="caption">
          {subtitle}
        </Text>
      ) : null}
    </View>
    <RowChevron />
  </PressableScale>
);

/** Label on the left, value on the right. */
export const DetailRow = ({
  label,
  value,
}: {
  label: string;
  value?: string;
}) => (
  <View className="min-h-[50px] flex-row items-center justify-between gap-4 px-4 py-2">
    <Text className="font-manrope-semibold text-sm text-muted">{label}</Text>
    <Text
      numberOfLines={1}
      ellipsizeMode="middle"
      className="shrink font-manrope-extrabold text-[15px] tabular-nums text-foreground"
    >
      {value}
    </Text>
  </View>
);
