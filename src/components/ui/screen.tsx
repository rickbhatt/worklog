import { useTopInset } from "@/hooks/useTopInset";
import { cn } from "@/lib/utils";
import React from "react";
import { View } from "react-native";

/**
 * Screen shell: background and an optional header. A header (ScreenHeader) pads
 * itself for the status bar; without one, the screen does it.
 */
export const Screen = ({
  children,
  header,
  className,
  safeTop = !header,
}: {
  children: React.ReactNode;
  header?: React.ReactNode;
  className?: string;
  safeTop?: boolean;
}) => {
  const top = useTopInset();

  return (
    <View
      className={cn("flex-1 bg-background", className)}
      style={{ paddingTop: safeTop ? top : 0 }}
    >
      {header}
      {children}
    </View>
  );
};
