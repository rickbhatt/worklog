import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import React from "react";
import {
  KeyboardStickyView,
  useKeyboardState,
} from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const BUTTON_HEIGHT = 56;

/** Distance from the bottom of the screen to the button, keyboard included. */
const useFooterPadding = () => {
  const { bottom } = useSafeAreaInsets();
  const keyboard = useKeyboardState();
  return keyboard.isVisible ? 12 : Math.max(bottom, 24);
};

/** How far up the save button reaches, so the snackbar can sit above it. */
export const useFormFooterTop = () => useFooterPadding() + BUTTON_HEIGHT;

/** Save button fixed to the bottom of a form; it rises with the keyboard. */
const FormFooter = ({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) => {
  const paddingBottom = useFooterPadding();

  return (
    <KeyboardStickyView
      className="bg-background px-5 pt-4"
      style={{ paddingBottom }}
    >
      <Button onPress={onPress}>
        <Text>{label}</Text>
      </Button>
    </KeyboardStickyView>
  );
};

export default FormFooter;
