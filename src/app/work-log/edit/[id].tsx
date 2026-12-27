import FileWorklogForm from "@/components/file-worklog-form";
import ScreenHeader from "@/components/screen-header";
import { Screen } from "@/components/ui/screen";
import {
  DuplicateFileLogError,
  SplitFileError,
  updateFileLogById,
} from "@/db/mutations/fileworklog.mutations";
import { getFileLogById, getPartsOfLog } from "@/db/queries/fileworklog.queries";
import { useDb } from "@/hooks/useDb";
import { isValidArticleId } from "@/lib/utils";
import { useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import { snackbar } from "@/lib/snackbar";
import { FileLogsSelectType, FileWorklogFormData } from "type";

const EditFileLog = () => {
  const { id } = useLocalSearchParams();

  const [formData, setFormData] = useState<FileWorklogFormData>({});
  const [savedArticleId, setSavedArticleId] = useState<string | undefined>();
  const [otherParts, setOtherParts] = useState<FileLogsSelectType[]>([]);

  const db = useDb();

  // fetch file log by id
  const getFileLog = async () => {
    try {
      const row = await getFileLogById(db, id as string);

      const parts = await getPartsOfLog(db, row);

      const initialData: FileWorklogFormData = {
        journalId: row.journalId,
        articleId: row.articleId,
        lepPages: row.lepPages,
        timeTaken: row.timeTaken,
        workedAt: row.workedAt,
        isSml: row.isSml,
        isOT: row.isOT,
        isND: row.isND,
        isCompensatedFile: row.isCompensatedFile,
        isQcFile: row.isQcFile,
        isMdc: row.isMdc,
        remarks: row.remarks,
        totalPages: row.totalPages,
        isSplit: row.totalPages !== null,
      };

      setOtherParts(parts.filter((part) => part.id !== row.id));

      setSavedArticleId(row.articleId);

      setFormData(initialData);
    } catch {
      snackbar.error("Failed to get log");
    }
  };

  const handleSubmit = async ({ isSplit, ...data }: FileWorklogFormData) => {
    // an older log with a shorter ID can still be edited while its ID is unchanged
    if (
      data.articleId !== savedArticleId &&
      !isValidArticleId(data.articleId)
    ) {
      snackbar.error("Article ID must be 5 digits");
      return;
    }

    if (formData.isCompensatedFile && !data.remarks) {
      snackbar.error(
        "Please enter the date of work for compensated file in the remarks field",
      );
      return;
    }
    try {
      let row = await updateFileLogById({
        db,
        id: id as string,
        // chip on without a total is 0, which the update rejects with a message
        data: { ...data, totalPages: isSplit ? (data.totalPages ?? 0) : null },
      });

      setSavedArticleId(data.articleId);
      snackbar.success(`Updated ${row?.journalId}-${row?.articleId} successfully`);
    } catch (error) {
      if (
        error instanceof DuplicateFileLogError ||
        error instanceof SplitFileError
      ) {
        snackbar.error(error.message);
        return;
      }
      console.error("Failed to submit file log", error);
      snackbar.error("Failed to submit file log");
    }
  };

  useEffect(() => {
    if (id) {
      getFileLog();
    }
  }, [id]);

  return (
    <Screen
      header={<ScreenHeader title="Edit log" backButtonVisible />}
    >
      <FileWorklogForm
        value={formData}
        onChange={setFormData}
        onSubmit={handleSubmit}
        submitLabel="Update log"
        otherParts={otherParts}
      />
    </Screen>
  );
};

export default EditFileLog;
