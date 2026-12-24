import AlertDialogBox from "@/components/alert-dialogbox";
import { IconButton } from "@/components/ui/icon-button";
import { DetailRow, ListGroup } from "@/components/ui/list-group";
import { TypeTag } from "@/components/ui/pill";
import { sheetStyles } from "@/components/ui/sheet";
import { deleteFileLogById } from "@/db/mutations/fileworklog.mutations";
import { getFileLogById, getPartsOfLog } from "@/db/queries/fileworklog.queries";
import { useDb } from "@/hooks/useDb";
import { pagesLeft } from "@/lib/split-file";
import { convertTimeTakenToHoursMins, formatDateTime } from "@/lib/utils";
import { BottomSheetModal, BottomSheetView } from "@gorhom/bottom-sheet";
import { useRouter } from "expo-router";
import { Pencil, Trash2 } from "lucide-react-native";

import { RefObject, useEffect, useState } from "react";
import { Text, View } from "react-native";
import { snackbar } from "@/lib/snackbar";
import { FileLogsSelectType } from "type";

const LogDetailBottomsheet = ({
  ref,
  id,
}: {
  ref: RefObject<BottomSheetModal | null>;
  id: string;
}) => {
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [fileLog, setFileLog] = useState<FileLogsSelectType | null>(null);
  const [parts, setParts] = useState<FileLogsSelectType[]>([]);
  const [isAlertDialogOpen, setIsAlertDialogOpen] = useState<boolean>(false);

  const db = useDb();

  const router = useRouter();

  const modalOnChange = () => {
    if (!isModalOpen) {
      setIsModalOpen(true);
    }
  };

  // fetch file log by id
  const getFileLog = async () => {
    try {
      const row = await getFileLogById(db, id);

      setFileLog(row);
      setParts(await getPartsOfLog(db, row));
    } catch {
      snackbar.error("Failed to get log");
    }
  };

  // handles edit button press
  const handleEditPress = () => {
    ref.current?.close();
    router.push(`/work-log/edit/${id}`);
  };

  // handles delete button press and opens alert dialog
  const handleDelete = async () => {
    ref.current?.close();
    setIsAlertDialogOpen(true);
  };

  // handles confirm delete in alert dialog
  const handleConfirmDelete = async () => {
    try {
      let row = await deleteFileLogById(db, id);

      setIsAlertDialogOpen(false);
      snackbar.success(`${row?.journalId}-${row?.articleId} deleted successfully`);
    } catch {
      snackbar.error("Failed to delete log");
    }
  };

  // fetch file log when modal is opened
  useEffect(() => {
    if (isModalOpen) {
      getFileLog();
    }
  }, [isModalOpen]);

  return (
    <>
      <BottomSheetModal
        name="log-detail"
        onChange={modalOnChange}
        {...sheetStyles}
        onDismiss={() => setIsModalOpen(false)}
        enableContentPanningGesture={true}
        enableDismissOnClose
        enableDynamicSizing={true}
        ref={ref}
      >
        <BottomSheetView className="flex-col gap-5 px-5 pb-safe-offset-6 pt-2">
          {/* Header */}
          <View className="flex-row items-center justify-between gap-3">
            <View className="min-w-0 flex-1 gap-1">
              <Text
                numberOfLines={1}
                className="title-sheet"
              >
                {fileLog?.journalId}-{fileLog?.articleId}
              </Text>
              <View className="flex-row flex-wrap gap-1.5">
                <TypeTag
                  label={fileLog?.isSml === 1 ? "SML" : "MNL"}
                />
                {fileLog?.isSml === 1 && fileLog?.isND === 1 && (
                  <TypeTag label="ND" />
                )}
                {fileLog?.isOT === 1 && <TypeTag label="OT" />}
                {fileLog?.isQcFile === 1 && <TypeTag label="QC" />}
                {fileLog?.isMdc === 1 && <TypeTag label="MDC" />}
                {fileLog?.isCompensatedFile === 1 && (
                  <TypeTag label="COMP" />
                )}
              </View>
            </View>
            <View className="flex-row gap-2.5">
              <IconButton
                icon={Trash2}
                tone="delete"
                label="Delete log"
                onPress={handleDelete}
              />
              <IconButton
                icon={Pencil}
                tone="primary"
                label="Edit log"
                afterPress={handleEditPress}
              />
            </View>
          </View>

          {/* Content */}
          <ListGroup>
            <DetailRow
              label="LEP pages"
              value={fileLog?.lepPages?.toString()}
            />
            <DetailRow
              label="Time taken"
              value={convertTimeTakenToHoursMins(fileLog?.timeTaken)}
            />
            <DetailRow
              label="Worked on"
              value={formatDateTime(fileLog?.workedAt).shortDateWithYear}
            />
          </ListGroup>
          {fileLog && fileLog.totalPages !== null && (
            <View className="form-group">
              <View className="flex-row items-center justify-between">
                <Text className="form-label">All days</Text>
                <Text className="caption">
                  {pagesLeft(
                    fileLog.totalPages,
                    ...parts.map((part) => part.lepPages),
                  )}{" "}
                  of {fileLog.totalPages} pages left
                </Text>
              </View>
              <ListGroup>
                {parts.map((part) => (
                  <DetailRow
                    key={part.id}
                    label={formatDateTime(part.workedAt).shortDateWithYear}
                    value={`${part.lepPages} pages · ${convertTimeTakenToHoursMins(part.timeTaken)}`}
                  />
                ))}
              </ListGroup>
            </View>
          )}
          {fileLog?.remarks ? (
            <View className="gap-1.5">
              <Text className="form-label">Remarks</Text>
              <Text className="body">{fileLog.remarks}</Text>
            </View>
          ) : null}
        </BottomSheetView>
      </BottomSheetModal>
      <AlertDialogBox
        open={isAlertDialogOpen}
        onOpenChange={setIsAlertDialogOpen}
        title={`Delete ${fileLog?.journalId}-${fileLog?.articleId}?`}
        description="Deleting this log cannot be undone"
        cancelText="Cancel"
        actionText="Delete"
        destructive
        onAction={handleConfirmDelete}
      />
    </>
  );
};

export default LogDetailBottomsheet;
