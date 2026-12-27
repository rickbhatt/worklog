import AlertDialogBox from "@/components/alert-dialogbox";
import CtrLogForm from "@/components/ctr-log-form";
import FileWorklogForm from "@/components/file-worklog-form";
import ScreenHeader from "@/components/screen-header";
import { Screen } from "@/components/ui/screen";
import { SegmentedControl } from "@/components/ui/segmented-control";
import {
  createCtrLog,
  DuplicateCtrLogError,
} from "@/db/mutations/ctr.mutations";
import {
  ContinuationAvailableError,
  createFileLog,
  DuplicateFileLogError,
  SplitFileError,
} from "@/db/mutations/fileworklog.mutations";
import { getFileLogById, getPartsOfLog } from "@/db/queries/fileworklog.queries";
import { useDb } from "@/hooks/useDb";
import { pagesLeft } from "@/lib/split-file";
import { formatDateTime, isValidArticleId, validateForm } from "@/lib/utils";
import { useLocalSearchParams } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import { View } from "react-native";
import { snackbar } from "@/lib/snackbar";
import {
  FileLogsCreateInput,
  FileLogsSelectType,
  FileWorklogFormData,
} from "type";

const LOG_KINDS = [
  { label: "File log", value: "file" },
  { label: "CTR", value: "ctr" },
] as const;

const EMPTY_FORM: FileWorklogFormData = {
  journalId: undefined,
  articleId: undefined,
  lepPages: undefined,
  totalPages: undefined,
  timeTaken: undefined,
  workedAt: undefined,
  isSml: 0,
  isOT: 0,
  isND: 0,
  isCompensatedFile: 0,
  isQcFile: 0,
  isMdc: 0,
  remarks: undefined,
  isSplit: false,
};

type LogKind = (typeof LOG_KINDS)[number]["value"];

const CreateWorkLog = () => {
  const [kind, setKind] = useState<LogKind>("file");
  const [ctrWorkedAt, setCtrWorkedAt] = useState<string | undefined>();

  const [formData, setFormData] = useState<FileWorklogFormData>(EMPTY_FORM);

  // Set when this log is the next day of a file that's already logged.
  const { continueFrom } = useLocalSearchParams<{ continueFrom?: string }>();
  const [earlierParts, setEarlierParts] = useState<FileLogsSelectType[]>([]);
  const [continuable, setContinuable] =
    useState<ContinuationAvailableError | null>(null);

  const db = useDb();

  /** Turns the form into the next part of the given log's file. */
  const startContinuation = useCallback(
    async (logId: string, keepPages: boolean) => {
      try {
        const log = await getFileLogById(db, logId);
        if (!log) {
          snackbar.error("The earlier log no longer exists");
          return;
        }
        const splitParts = await getPartsOfLog(db, log);
        const parts = splitParts.length > 0 ? splitParts : [log];

        const totalPages = log.totalPages ?? undefined;
        const left = pagesLeft(totalPages, ...parts.map((p) => p.lepPages));

        setEarlierParts(parts);
        setFormData((prev) => ({
          ...prev,
          journalId: log.journalId,
          articleId: log.articleId,
          isSml: log.isSml,
          isND: 0,
          isSplit: true,
          totalPages: totalPages ?? prev.totalPages,
          ...(!keepPages && {
            isQcFile: log.isQcFile,
            isMdc: log.isMdc,
            remarks: log.isQcFile === 1 ? "QC" : undefined,
          }),
          lepPages:
            totalPages !== undefined && (!keepPages || log.isSml === 1)
              ? left
              : prev.lepPages,
        }));
      } catch (error) {
        console.error("Failed to load the earlier log", error);
        snackbar.error("Failed to load the earlier log");
      }
    },
    [db],
  );

  useEffect(() => {
    if (continueFrom) startContinuation(continueFrom, false);
  }, [continueFrom, startContinuation]);

  // Changing the IDs makes it a different file, so it's no longer a continuation.
  const handleFormChange: typeof setFormData = (action) => {
    const next = typeof action === "function" ? action(formData) : action;
    if (
      earlierParts.length > 0 &&
      (next.journalId !== formData.journalId ||
        next.articleId !== formData.articleId)
    ) {
      setEarlierParts([]);
    }
    setFormData(action);
  };

  const handleSubmit = async () => {
    const requiredFields = [
      { key: "journalId", message: "Please enter a journal ID" },
      { key: "articleId", message: "Please enter an article ID" },
      { key: "lepPages", message: "Please enter LEP pages" },
      { key: "timeTaken", message: "Please enter time taken" },
      { key: "workedAt", message: "Please select worked at date" },
    ] as const;

    const missingField = validateForm(formData, requiredFields);

    if (missingField) {
      snackbar.error(missingField.message);
      return;
    }

    // a continued file keeps the ID it was first logged with
    if (earlierParts.length === 0 && !isValidArticleId(formData.articleId)) {
      snackbar.error("Article ID must be 5 digits");
      return;
    }

    if (formData.isSplit && !Number(formData.totalPages)) {
      snackbar.error("Please enter the file's total pages");
      return;
    }

    if (formData.isCompensatedFile && !formData.remarks) {
      snackbar.error(
        "Please enter the date of work for compensated file in the remarks field",
      );
      return;
    }

    const payload: FileLogsCreateInput = {
      journalId: formData.journalId!,
      articleId: formData.articleId!,
      lepPages: formData.lepPages!,
      totalPages: formData.isSplit ? formData.totalPages : null,
      timeTaken: formData.timeTaken!,
      workedAt: formData.workedAt!,
      isSml: formData.isSml,
      isOT: formData.isOT,
      isND: formData.isND,
      isCompensatedFile: formData.isCompensatedFile,
      isQcFile: formData.isQcFile,
      isMdc: formData.isMdc,
      remarks: formData.remarks,
    };

    try {
      await createFileLog(db, payload, {
        continuation: earlierParts.length > 0,
      });

      setFormData(EMPTY_FORM);
      setEarlierParts([]);

      snackbar.success("Log saved successfully");
    } catch (error) {
      if (error instanceof ContinuationAvailableError) {
        setContinuable(error);
        return;
      }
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
  const handleCtrSubmit = async () => {
    if (!ctrWorkedAt) {
      snackbar.error("Please select worked on date");
      return;
    }

    try {
      await createCtrLog(db, ctrWorkedAt);
      setCtrWorkedAt(undefined);
      snackbar.success("CTR saved successfully");
    } catch (error) {
      if (error instanceof DuplicateCtrLogError) {
        snackbar.error(error.message);
        return;
      }
      console.error("Failed to submit CTR log", error);
      snackbar.error("Failed to save CTR");
    }
  };

  return (
    <Screen
      header={<ScreenHeader title="New log" backButtonVisible />}
    >
      <View className="px-5 pt-[5px]">
        <SegmentedControl options={LOG_KINDS} value={kind} onChange={setKind} />
      </View>
      {kind === "file" ? (
        <FileWorklogForm
          value={formData}
          onChange={handleFormChange}
          onSubmit={handleSubmit}
          otherParts={earlierParts}
        />
      ) : (
        <CtrLogForm
          workedAt={ctrWorkedAt}
          onChange={setCtrWorkedAt}
          onSubmit={handleCtrSubmit}
        />
      )}
      <AlertDialogBox
        open={continuable !== null}
        onOpenChange={(open) => !open && setContinuable(null)}
        title={`Continue ${continuable?.journalId}-${continuable?.articleId}?`}
        description={`This file is already logged on ${
          formatDateTime(continuable?.workedAt).shortDateWithYear
        }. You can add this log as another day of the same file.`}
        cancelText="Cancel"
        actionText="Continue file"
        onAction={() =>
          continuable && startContinuation(continuable.logId, true)
        }
      />
    </Screen>
  );
};
export default CreateWorkLog;
