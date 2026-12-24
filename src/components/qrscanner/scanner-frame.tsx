import { cn } from "@/lib/utils";
import { View } from "react-native";

const cornerBase = "absolute w-[46px] h-[46px] border-accent";

const ScannerFrame = () => (
  <View className="absolute top-1/2 left-1/2 w-64 h-64 -ml-32 -mt-32">
    {/* Top-left */}
    <View
      className={cn(
        cornerBase,
        "top-0 left-0 border-t-[6px] border-l-[6px] rounded-tl-2xl",
      )}
    />
    {/* Top-right */}
    <View
      className={cn(
        cornerBase,
        "top-0 right-0 border-t-[6px] border-r-[6px] rounded-tr-2xl",
      )}
    />
    {/* Bottom-left */}
    <View
      className={cn(
        cornerBase,
        "bottom-0 left-0 border-b-[6px] border-l-[6px] rounded-bl-2xl",
      )}
    />
    {/* Bottom-right */}
    <View
      className={cn(
        cornerBase,
        "bottom-0 right-0 border-b-[6px] border-r-[6px] rounded-br-2xl",
      )}
    />
  </View>
);

export default ScannerFrame;
