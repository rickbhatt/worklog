import { COLORS } from "@/theme/tokens";
import React from "react";
import { ActivityIndicator, View } from "react-native";

const LoadingScreen = () => (
  <View className="flex-1 items-center justify-center bg-background">
    <ActivityIndicator size="large" color={COLORS.ink} />
  </View>
);

export default LoadingScreen;
