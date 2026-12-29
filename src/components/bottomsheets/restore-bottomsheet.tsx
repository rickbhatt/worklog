import { Button } from "@/components/ui/button";
import StatusLoader from "@/components/status-loader";
import { IconTile } from "@/components/ui/list-group";
import { Text as UIText } from "@/components/ui/text";
import { backupDateTimeDisplay, formatBackupSize } from "@/lib/utils";
import { COLORS } from "@/theme/tokens";
import { BottomSheetModal } from "@gorhom/bottom-sheet";
import { CloudDownload } from "lucide-react-native";
import React, { RefObject, useState } from "react";

import { restoreBackupFromDrive } from "@/services/backupService";
import { Text, View } from "react-native";

const RestoreBottomsheet = ({
  ref,
  data,
}: {
  ref: RefObject<BottomSheetModal | null>;
  data: {
    lastBackedUpDate: string;
    size: string;
    checksum: string;
    driveFileId: string;
    name: string;
  };
}) => {
  const [isRestoring, setIsRestoring] = useState(false);

  const handleRestore = async () => {
    setIsRestoring(true);
    await restoreBackupFromDrive({
      id: data.driveFileId,
      md5Checksum: data.checksum,
      size: data.size,
      name: data.name,
      modifiedTime: data.lastBackedUpDate,
    });
  };

  return (
    <BottomSheetModal
      enableDynamicSizing={false}
      name="restore-backup"
      snapPoints={["100%"]}
      enablePanDownToClose={false}
      handleComponent={null}
      backgroundStyle={{ backgroundColor: COLORS.bg, borderRadius: 0 }}
      ref={ref}
      enableOverDrag={false}
    >
      <View className="flex-1 flex-col items-center px-5 p-safe">
        <View className="flex-col items-center pt-4">
          <Text className="title-pushed">Restore backup</Text>
        </View>

        {!isRestoring ? (
          <>
            <View className="flex-1 flex-col gap-[30px] items-center justify-center">
              <View className="flex-col items-center gap-2">
                <IconTile
                  icon={CloudDownload}
                  tone="success"
                  size="lg"
                />
                <Text className="mt-3 font-manrope-extrabold text-lg text-foreground">
                  Backup found
                </Text>
                <Text className="font-manrope-extrabold text-2xl leading-[30px] tracking-[-0.4px] text-foreground">
                  {backupDateTimeDisplay(data.lastBackedUpDate)}
                </Text>
                <Text className="note">
                  {formatBackupSize(parseInt(data?.size || "0"))}
                </Text>
              </View>
              <View className="flex-row justify-center px-3">
                <Text className="body text-center text-muted">
                  Restore your data from Google Drive now. If you don’t restore
                  now, you won’t be able to restore later.
                </Text>
              </View>
            </View>
            <View className="flex-row justify-center gap-3.5 pb-4 pr-[3px]">
              <Button
                onPress={() => ref.current?.close()}
                className="flex-1 basis-0"
                size="pair"
                variant="secondary"
              >
                <UIText>Skip</UIText>
              </Button>
              <Button
                onPress={handleRestore}
                size="pair"
                className="flex-1 basis-0"
              >
                <UIText>Restore</UIText>
              </Button>
            </View>
          </>
        ) : (
          <View className="flex-1 items-center justify-center gap-[22px] self-stretch px-6 pb-24">
            <IconTile icon={CloudDownload} tone="success" size="lg" />
            <StatusLoader message="Please wait while we restore your data..." />
          </View>
        )}
      </View>
    </BottomSheetModal>
  );
};

export default RestoreBottomsheet;
