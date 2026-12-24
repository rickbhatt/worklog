import { cn } from "@/lib/utils";
import React from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

/** Screen shell: background, top safe-area padding and an optional header. */
export const Screen = ({
  children,
  header,
  className,
  safeTop = true,
}: {
  children: React.ReactNode;
  header?: React.ReactNode;
  className?: string;
  safeTop?: boolean;
}) => {
  const { top } = useSafeAreaInsets();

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
