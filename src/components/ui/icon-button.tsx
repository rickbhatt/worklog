import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import type { LucideIcon } from "lucide-react-native";
import React from "react";

/**
 * Square icon button with a hard shadow: white, yellow for the main action, or
 * white with a red icon for one that deletes.
 */
export const IconButton = ({
  icon,
  label,
  tone = "plain",
  size = "icon",
  onPress,
  afterPress,
}: {
  icon: LucideIcon;
  /** Read by screen readers; the button has no visible text. */
  label: string;
  tone?: "plain" | "primary" | "delete";
  /** `iconField` is as high as the text field next to it. */
  size?: "icon" | "iconField";
  onPress?: () => void;
  /** Use this one to open a screen (see `PressableScale`). */
  afterPress?: () => void;
}) => (
  <Button
    variant={tone === "primary" ? "primary" : "tertiary"}
    size={size}
    onPress={onPress}
    afterPress={afterPress}
    accessibilityLabel={label}
  >
    <Icon
      as={icon}
      size={19}
      strokeWidth={2.1}
      className={tone === "delete" ? "text-destructive" : "text-foreground"}
    />
  </Button>
);
