import { COLORS } from "@/theme/tokens";
import { Stack } from "expo-router";
import React from "react";

const WorkLogLayout = () => {
  return (
    <Stack
      screenOptions={{
        // Screens render their own header (ScreenHeader).
        headerShown: false,
        animation: "ios_from_right",
        contentStyle: { backgroundColor: COLORS.bg },
      }}
    >
      <Stack.Screen name="create" options={{ title: "Create Log" }} />
      <Stack.Screen name="edit/[id]" options={{ title: "Edit Log" }} />
    </Stack>
  );
};

export default WorkLogLayout;
