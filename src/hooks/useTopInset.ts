import Constants from "expo-constants";
import { useSafeAreaInsets } from "react-native-safe-area-context";

/**
 * Space to leave for the status bar. While the app starts, Android briefly
 * reports a top inset of 0, which put the title under the status bar, so the
 * phone's fixed status bar height is used instead.
 */
export const useTopInset = () => {
  const { top } = useSafeAreaInsets();
  return top || Constants.statusBarHeight;
};
