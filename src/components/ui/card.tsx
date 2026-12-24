import { cn } from "@/lib/utils";
import { hardShadow } from "@/theme/tokens";
import React from "react";
import { View, type ViewProps } from "react-native";

type CardProps = ViewProps & {
  className?: string;
  /** Heavier outline and a hard shadow, for a screen's main card. */
  raised?: boolean;
};

/** White card with an ink outline. */
export const Card = ({ className, style, raised, ...props }: CardProps) => (
  <View
    className={cn(
      "rounded-[18px] border-[1.5px] border-ink bg-surface",
      raised && "border-2",
      className,
    )}
    style={[raised && { boxShadow: hardShadow("bold") }, style]}
    {...props}
  />
);

/** Yellow card with the heaviest outline and shadow. */
export const HeroCard = ({ className, style, ...props }: CardProps) => (
  <View
    className={cn(
      "rounded-[20px] border-[2.5px] border-ink bg-accent",
      className,
    )}
    style={[{ boxShadow: hardShadow("dialog") }, style]}
    {...props}
  />
);
