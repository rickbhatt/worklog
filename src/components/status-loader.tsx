import HorzLoader from "@/components/horz-loader";
import { Text, View } from "react-native";

/** Message with a moving yellow bar under it, while something is running. */
const StatusLoader = ({ message }: { message: string }) => (
  <View
    accessibilityRole="progressbar"
    accessibilityLabel={message}
    accessibilityLiveRegion="polite"
    className="gap-3 self-stretch"
  >
    <Text className="text-center font-manrope-bold text-sm text-foreground">
      {message}
    </Text>
    <HorzLoader duration={1000} />
  </View>
);

export default StatusLoader;
