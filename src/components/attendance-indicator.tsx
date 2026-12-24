import AttendanceOverrideBottomsheet from "@/components/bottomsheets/attendance-override-bottomsheet";
import { PressableScale } from "@/components/ui/pressable";
import { COLORS } from "@/theme/tokens";
import { BottomSheetModal } from "@gorhom/bottom-sheet";
import * as Haptics from "expo-haptics";
import { useCallback, useRef } from "react";
import { View } from "react-native";
import Svg, { Polygon } from "react-native-svg";

export type AttendanceType = "full" | "half" | "absent" | "empty";

type AttendanceIndicatorProps = {
  type: AttendanceType;
  /** ISO date; when set the box is pressable and opens the override sheet. */
  date?: string;
  /** Box size; 28 in the calendar, 16 in the legend. */
  size?: number;
};

/**
 * Attendance box. Full = green; half = green in one diagonal half; absent =
 * white; all with an ink outline. Empty = no data / future.
 * (No dashed borders: Android doesn't redraw a view whose borderStyle
 * changes, so a dashed box stayed dashed after an attendance override.)
 */
const AttendanceIndicator = ({
  type,
  date,
  size = 28,
}: AttendanceIndicatorProps) => {
  const bottomSheetModalRef = useRef<BottomSheetModal>(null);

  const handlePress = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    bottomSheetModalRef.current?.present();
  }, []);

  const radius = size >= 20 ? 9 : 5;
  const box = { width: size, height: size, borderRadius: radius };

  const indicator =
    type === "empty" ? (
      <View style={box} />
    ) : (
      <View
        className="overflow-hidden border-[1.5px] border-ink"
        style={[
          box,
          {
            backgroundColor: type === "full" ? COLORS.success : COLORS.surface,
          },
        ]}
      >
        {type === "half" && (
          <Svg width={size} height={size}>
            <Polygon
              points={`0,0 ${size},0 0,${size}`}
              fill={COLORS.success}
            />
          </Svg>
        )}
      </View>
    );

  // legend swatch / future day (no date) — not pressable
  if (!date) {
    return indicator;
  }

  return (
    <>
      <PressableScale
        onPress={handlePress}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel={`${date}: ${type === "full" ? "full day" : type === "half" ? "half day" : "absent"}. Change attendance`}
      >
        {indicator}
      </PressableScale>
      <AttendanceOverrideBottomsheet ref={bottomSheetModalRef} date={date} />
    </>
  );
};

export default AttendanceIndicator;
