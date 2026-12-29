import LogDetailBottomsheet from "@/components/bottomsheets/log-detail-bottomsheet";
import { Icon } from "@/components/ui/icon";
import { IconTile, RowChevron } from "@/components/ui/list-group";
import { TypeTag } from "@/components/ui/pill";
import { PressableScale } from "@/components/ui/pressable";
import { BottomSheetModal } from "@gorhom/bottom-sheet";
import { SplitProgress } from "@/lib/split-file";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { CornerDownRight, FileText } from "lucide-react-native";
import React, { useCallback, useRef } from "react";
import { Text, View } from "react-native";
import { FileLogsListItemType } from "type";

// Extra flags shown as white tags after the coloured file type tag.
const FLAG_LABELS: Partial<Record<keyof FileLogsListItemType, string>> = {
  isND: "ND",
  isOT: "OT",
  isQcFile: "QC",
  isMdc: "MDC",
  isCompensatedFile: "COMP",
};

/**
 * One log row inside a day's card: file icon tile and type tag in the
 * colour of its type (SML / MNL), Journal-Article ID, flag tags (ND, OT, QC,
 * MDC, COMP), page count and chevron. Long-press opens the log details sheet.
 * A split file also shows its progress, and its latest part a Continue button while pages remain.
 */
const LogCard = ({
  item,
  progress,
}: {
  item: FileLogsListItemType;
  /** Set when the file is split over several days. */
  progress?: SplitProgress;
}) => {
  const router = useRouter();
  const bottomSheetModalRef = useRef<BottomSheetModal>(null);

  const handleLongPress = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    bottomSheetModalRef.current?.present();
  }, []);

  const isSml = item.isSml === 1;
  const flags = (Object.keys(FLAG_LABELS) as (keyof FileLogsListItemType)[])
    .filter((key) => item[key] === 1)
    .map((key) => FLAG_LABELS[key]!);

  return (
    <>
      <PressableScale
        onPress={handleLongPress}
        accessibilityLabel={[
          `${item.journalId}-${item.articleId}`,
          isSml ? "SML" : "Manual",
          ...flags,
          `${item.lepPages} pages`,
          ...(progress
            ? [
                `Part ${progress.part}`,
                `${progress.pagesSoFar} of ${progress.total} pages done`,
              ]
            : []),
        ].join(", ")}
        accessibilityHint="Long press for details"
        className="min-h-[66px] flex-row items-center gap-3 px-3.5 py-3"
      >
        <IconTile icon={FileText} tone={isSml ? "sml" : "mnl"} />
        <View className="min-w-0 flex-1 gap-[5px]">
          <Text
            numberOfLines={1}
            className="font-manrope-bold text-[15px] text-foreground"
          >
            {item.journalId}-{item.articleId}
          </Text>
          <View className="flex-row flex-wrap gap-1.5">
            <TypeTag label={isSml ? "SML" : "MNL"} />
            {flags.map((label) => (
              <TypeTag key={label} label={label} />
            ))}
            {progress && (
              <TypeTag
                label={`Part ${progress.part} · ${progress.pagesSoFar}/${progress.total}`}
              />
            )}
          </View>
        </View>
        <Text className="number text-lg">{item.lepPages}</Text>
        <RowChevron />
      </PressableScale>
      {progress?.isLatest && progress.remaining > 0 && (
        <View className="flex-row items-center justify-between gap-3 px-3.5 pb-3">
          <Text className="caption flex-1">
            {progress.remaining} {progress.remaining === 1 ? "page" : "pages"}{" "}
            left
          </Text>
          <PressableScale
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }}
            afterPress={() =>
              router.push({
                pathname: "/work-log/create",
                params: { continueFrom: item.id },
              })
            }
            accessibilityRole="button"
            accessibilityLabel={`Continue ${item.journalId}-${item.articleId}`}
            className="h-11 flex-row items-center gap-1.5 rounded-full border-[1.5px] border-ink bg-accent-soft px-4"
          >
            <Icon
              as={CornerDownRight}
              size={16}
              strokeWidth={2.2}
              className="text-foreground"
            />
            <Text className="font-manrope-extrabold text-sm text-foreground">
              Continue
            </Text>
          </PressableScale>
        </View>
      )}
      <LogDetailBottomsheet ref={bottomSheetModalRef} id={item.id} />
    </>
  );
};

export default LogCard;
