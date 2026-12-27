import AlertDialogBox from "@/components/alert-dialogbox";
import FormInput from "@/components/form-input";
import { Button } from "@/components/ui/button";
import { sheetStyles, useSheetBottomPadding } from "@/components/ui/sheet";
import { Text } from "@/components/ui/text";
import { updateOldSmlLogs } from "@/db/mutations/fileworklog.mutations";
import { countOldSmlLogs } from "@/db/queries/fileworklog.queries";
import { useDb } from "@/hooks/useDb";
import { useLiveData } from "@/hooks/useLiveData";
import { snackbar } from "@/lib/snackbar";
import { DEFAULT_SML_PAGES } from "@/lib/split-file";
import { formatDateTime, getCurrentDate } from "@/lib/utils";
import { BottomSheetModal, BottomSheetView } from "@gorhom/bottom-sheet";
import React, { RefObject, useState } from "react";
import { Text as RNText, View } from "react-native";

const logsLabel = (count: number) =>
  `${count} SML ${count === 1 ? "log" : "logs"}`;

/** Moves SML logs saved at the old fixed page count to the active target's, from a chosen date on. */
const UpdateSmlLogsSheet = ({
  ref,
  smlPages,
}: {
  ref: RefObject<BottomSheetModal | null>;
  /** Pages an SML file counts as under the active target. */
  smlPages: number;
}) => {
  const [startDate, setStartDate] = useState<string | undefined>();
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  const db = useDb();
  const bottomPadding = useSheetBottomPadding();

  const { data, isLoading } = useLiveData(
    countOldSmlLogs(db, startDate ?? getCurrentDate()),
    [startDate],
  );
  const total = data[0]?.total ?? 0;
  const change = `${DEFAULT_SML_PAGES} → ${smlPages} pages`;
  const startLabel = formatDateTime(startDate).shortDateWithYear;

  const handleUpdatePress = () => {
    if (!startDate) {
      snackbar.error("Please select a start date");
      return;
    }
    if (isLoading) return;
    if (total === 0) {
      snackbar.info("No SML logs to update from this date");
      return;
    }
    ref.current?.close();
    setIsConfirmOpen(true);
  };

  const handleConfirm = async () => {
    if (!startDate) return;
    try {
      const updated = await updateOldSmlLogs(db, startDate, smlPages);
      setStartDate(undefined);
      snackbar.success(`Updated ${logsLabel(updated)}`);
    } catch {
      snackbar.error("Failed to update SML logs");
    }
  };

  return (
    <>
      <BottomSheetModal
        ref={ref}
        name="update-sml-logs"
        {...sheetStyles}
        enableDynamicSizing
      >
        <BottomSheetView
          className="gap-5 px-5 pt-2"
          style={{ paddingBottom: bottomPadding }}
        >
          <View className="gap-1">
            <RNText className="title-sheet">Update old SML logs</RNText>
            <RNText className="note">
              Changes SML logs from {DEFAULT_SML_PAGES} to {smlPages} pages.
              Earlier logs, ND files and split files stay as they are.
            </RNText>
          </View>

          <View className="form-group">
            <FormInput
              label="Worked on or after"
              name="workedAt"
              inputType="date"
              placeholder="Select a date"
              value={startDate}
              onChange={(_, value) => setStartDate(value.toString())}
              maxDate={new Date(getCurrentDate())}
            />
            {startDate && !isLoading && (
              <RNText className="caption">
                {total === 0
                  ? "No logs to update from this date"
                  : `${logsLabel(total)}: ${change}`}
              </RNText>
            )}
          </View>

          <Button onPress={handleUpdatePress}>
            <Text>Update logs</Text>
          </Button>
        </BottomSheetView>
      </BottomSheetModal>
      <AlertDialogBox
        open={isConfirmOpen}
        onOpenChange={setIsConfirmOpen}
        title={`Update ${logsLabel(total)}?`}
        description={`Logs from ${startLabel} on go from ${change}. This cannot be undone, so back up first if you might want the old numbers.`}
        cancelText="Cancel"
        actionText="Update"
        onAction={handleConfirm}
      />
    </>
  );
};

export default UpdateSmlLogsSheet;
