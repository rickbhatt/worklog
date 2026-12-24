import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/utils";
import { DailyStatus, getDailyStatus } from "@/theme/tokens";
import type { LucideIcon } from "lucide-react-native";
import React from "react";
import { Text, View } from "react-native";

type Tone = "soft" | "surface" | DailyStatus;

const TONES: Record<Tone, string> = {
  soft: "bg-accent-soft",
  surface: "bg-surface",
  success: "bg-success",
  warning: "bg-warning",
  neutral: "bg-neutral",
};

/** Small outlined pill with a bright or pale fill and ink text. */
export const Pill = ({
  tone = "soft",
  children,
  icon,
  className,
}: {
  tone?: Tone;
  children: React.ReactNode;
  icon?: LucideIcon;
  className?: string;
}) => (
  <View
    className={cn(
      "flex-row items-center gap-[5px] rounded-[9px] border-[1.5px] border-ink px-2 py-0.5",
      TONES[tone],
      className,
    )}
  >
    {icon && (
      <Icon
        as={icon}
        size={13}
        strokeWidth={2.8}
        className="text-foreground"
      />
    )}
    <Text
      numberOfLines={1}
      textBreakStrategy="simple"
      className="font-manrope-extrabold text-xs tabular-nums text-foreground"
    >
      {children}
    </Text>
  </View>
);

/** Small tag: file type (SML / MNL, in its colour) or a white flag. */
export const TypeTag = ({ label }: { label: string }) => (
  <View
    className={cn(
      "self-start rounded-[7px] border-[1.5px] border-ink px-[7px]",
      label === "SML" ? "bg-sml" : label === "MNL" ? "bg-mnl" : "bg-surface",
    )}
  >
    <Text
      numberOfLines={1}
      textBreakStrategy="simple"
      className="font-manrope-extrabold text-[11px] leading-4 tracking-[0.4px] tabular-nums text-foreground"
    >
      {label}
    </Text>
  </View>
);

/** Daily % of target, coloured by the status rule. */
export const StatusPill = ({ percent }: { percent: number }) => {
  const label = Number.isInteger(percent)
    ? `${percent}%`
    : `${percent.toFixed(2)}%`;
  return <Pill tone={getDailyStatus(percent)}>{label}</Pill>;
};
