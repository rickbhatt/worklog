import { COLORS } from "@/theme/tokens";
import {
  BottomSheetBackdrop,
  type BottomSheetBackdropProps,
} from "@gorhom/bottom-sheet";
import React from "react";
import { StyleSheet } from "react-native";
import { useKeyboardState } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

/**
 * Bottom padding for a dynamically sized sheet's content. While the keyboard
 * is open the padding grows by its height, so the sheet rises above it.
 * (The sheet library's own keyboard handling doesn't fire with the app's
 * edge-to-edge + react-native-keyboard-controller setup.)
 */
export const useSheetBottomPadding = (extra = 20) => {
  const { bottom } = useSafeAreaInsets();
  const keyboard = useKeyboardState();
  return keyboard.isVisible ? keyboard.height + 16 : bottom + extra;
};

/** Dimmed backdrop shared by every bottom sheet. */
export const SheetBackdrop = (props: BottomSheetBackdropProps) => (
  <BottomSheetBackdrop
    {...props}
    disappearsOnIndex={-1}
    appearsOnIndex={0}
    opacity={0.5}
    style={[props.style, styles.backdrop]}
  />
);

/** Sheet chrome: cream with an ink outline, 28px top radius and an ink handle. */
export const sheetStyles = {
  backgroundStyle: {
    backgroundColor: COLORS.bg,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderColor: COLORS.ink,
    borderWidth: 2,
    borderBottomWidth: 0,
  },
  handleIndicatorStyle: {
    backgroundColor: COLORS.ink,
    width: 40,
    height: 5,
  },
  backdropComponent: SheetBackdrop,
};

const styles = StyleSheet.create({
  backdrop: { backgroundColor: COLORS.ink },
});
