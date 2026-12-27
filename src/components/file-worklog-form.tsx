import FormFooter from "@/components/form-footer";
import FormInput from "@/components/form-input";
import {
  JournalIdInput,
  JournalIdSuggestions,
  useJournalIdSuggestions,
} from "@/components/journal-id-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { ToggleChip } from "@/components/ui/toggle-chip";
import { getLatestTargetHour } from "@/db/queries/fileworklog.queries";
import { useDb } from "@/hooks/useDb";
import { useLiveData } from "@/hooks/useLiveData";
import { getSmlPages, pagesLeft } from "@/lib/split-file";
import { snackbar } from "@/lib/snackbar";
import { getCurrentDate } from "@/lib/utils";
import React from "react";
import { Text, View } from "react-native";
import {
  KeyboardAwareScrollView,
  useKeyboardState,
} from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FieldName, FileWorklogFormProps } from "type";

const FILE_TYPES = [
  { label: "MNL", value: "0" },
  { label: "SML", value: "1" },
] as const;

const FileWorklogForm = ({
  value,
  onSubmit,
  onChange,
  submitLabel = "Save log",
  otherParts = [],
}: FileWorklogFormProps) => {
  const { bottom } = useSafeAreaInsets();

  const journal = useJournalIdSuggestions(value.journalId);

  const keyboard = useKeyboardState();

  // what one whole SML file counts as under the active target
  const { data: targetData } = useLiveData(getLatestTargetHour(useDb()));
  const smlPages = getSmlPages(targetData[0]);

  const isSplit = !!value.isSplit;
  const left = pagesLeft(
    value.totalPages,
    value.lepPages,
    ...otherParts.map((p) => p.lepPages),
  );

  const toggleSplit = () =>
    onChange((prev) => {
      const split = !prev.isSplit;
      return {
        ...prev,
        isSplit: split,
        totalPages: undefined,
        // only older SML logs can still be split; an unsplit SML file is always the full page count
        lepPages: !split && prev.isSml === 1 ? smlPages : prev.lepPages,
      };
    });

  const handleInputChange = (field: FieldName, rawValue: string | number) => {
    if (field === "isSml") {
      const smlValue = Number(rawValue);
      if (smlValue === value.isSml) return;

      if (smlValue === 1) {
        // the file's other days would be left behind as parts of an SML file
        if (otherParts.length > 0) {
          snackbar.error("Only manual files can be split over several days");
          return;
        }
        onChange((prev) => ({
          ...prev,
          isSml: 1,
          isSplit: false,
          totalPages: undefined,
          lepPages: smlPages,
        }));
        return;
      }

      onChange((prev) => ({
        ...prev,
        isSml: 0,
        isND: 0,
        lepPages: prev.isSplit ? prev.lepPages : undefined,
      }));
    } else if (field === "isND") {
      const ndValue = Number(rawValue);
      onChange((prev) => ({
        ...prev,
        isND: ndValue,
        lepPages: ndValue === 1 ? 0 : smlPages,
        timeTaken: ndValue === 1 ? 0 : prev.timeTaken,
      }));
    } else if (field === "isQcFile") {
      const qcValue = Number(rawValue);
      onChange((prev) => ({
        ...prev,
        isQcFile: qcValue,
        remarks: qcValue === 1 ? "QC" : "",
      }));
    } else {
      onChange((prev) => ({
        ...prev,
        [field]: rawValue,
      }));
    }
  };

  const toggle = (field: FieldName, current: number | null | undefined) =>
    handleInputChange(field, current === 1 ? 0 : 1);

  // "Mark as" chips (they replace the old checkboxes). ND only applies to SML.
  const markAs: { field: FieldName; label: string; value?: number | null }[] = [
    ...(value.isSml === 1 && !isSplit
      ? [{ field: "isND" as FieldName, label: "ND", value: value.isND }]
      : []),
    { field: "isOT", label: "OT", value: value.isOT },
    { field: "isQcFile", label: "QC", value: value.isQcFile },
    { field: "isMdc", label: "MDC", value: value.isMdc },
    {
      field: "isCompensatedFile",
      label: "COMP",
      value: value.isCompensatedFile,
    },
  ];

  return (
    <View className="flex-1">
      <KeyboardAwareScrollView
        bottomOffset={bottom + 96}
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="flex-col gap-[17px] px-5 pt-[17px]"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: keyboard.isVisible ? 16 : 24,
        }}
      >
        <View className="flex-row gap-3">
          <JournalIdInput
            value={value.journalId}
            onChange={handleInputChange}
            onFocus={journal.onFocus}
            onBlur={journal.onBlur}
          />
          <FormInput
            label="Article ID"
            name="articleId"
            inputMode="numeric"
            maxLength={5}
            placeholder="23456"
            value={value.articleId}
            onChange={handleInputChange}
            rowMode
          />
        </View>

        {journal.open && (
          <JournalIdSuggestions
            query={value.journalId ?? ""}
            suggestions={journal.suggestions}
            onSelect={(id) => {
              journal.markPicked(id);
              handleInputChange("journalId", id);
            }}
          />
        )}

        <View className="form-group">
          <Text className="form-label">File type</Text>
          <SegmentedControl
            options={FILE_TYPES}
            value={
              value.isSml === 1 ? "1" : value.isSml === 0 ? "0" : undefined
            }
            onChange={(v) => handleInputChange("isSml", v)}
          />
        </View>

        <View className="flex-row gap-3">
          <FormInput
            label={isSplit ? "Pages this day" : "LEP pages"}
            value={value.lepPages}
            inputMode="numeric"
            maxLength={3}
            placeholder="63"
            editable={value.isSml !== 1 || isSplit}
            name="lepPages"
            onChange={handleInputChange}
            suffix="pages"
            rowMode
          />
          <FormInput
            label="Time taken"
            name="timeTaken"
            inputMode="numeric"
            timePreview
            maxLength={3}
            editable={value.isND !== 1}
            value={value.timeTaken}
            placeholder="60"
            onChange={handleInputChange}
            suffix="min"
            rowMode
          />
        </View>

        {isSplit && (
          <View className="form-group">
            <FormInput
              label="Total pages in file"
              value={value.totalPages}
              inputMode="numeric"
              maxLength={3}
              placeholder="90"
              editable={value.isSml !== 1}
              name="totalPages"
              onChange={handleInputChange}
              suffix="pages"
            />
            {Number(value.totalPages) > 0 && (
              <Text className="caption">
                {left < 0
                  ? `${-left} more than the file's total`
                  : left === 0
                    ? "This finishes the file"
                    : `${left} left after this day`}
              </Text>
            )}
          </View>
        )}

        {/* Only manual files can be split (an older split SML log can be unsplit).
            A file with other days logged stays split. */}
        {otherParts.length === 0 && (value.isSml !== 1 || isSplit) && (
          <View className="flex-row">
            <ToggleChip
              label="Continues another day"
              selected={isSplit}
              onToggle={toggleSplit}
            />
          </View>
        )}

        <View className="form-group">
          <Text className="form-label">Mark as</Text>
          <View className="flex-row flex-wrap gap-2">
            {markAs.map((chip) => (
              <ToggleChip
                key={chip.field}
                label={chip.label}
                selected={chip.value === 1}
                onToggle={() => toggle(chip.field, chip.value)}
            />
            ))}
          </View>
        </View>

        <FormInput
          label="Worked on"
          name="workedAt"
          placeholder="Select a date"
          value={value.workedAt}
          onChange={handleInputChange}
          inputType="date"
          maxDate={new Date(getCurrentDate())}
        />
        <FormInput
          label="Remarks"
          name="remarks"
          inputType="textarea"
          placeholder="Anything worth remembering about this file…"
          value={value.remarks}
          onChange={handleInputChange}
        />
      </KeyboardAwareScrollView>
      <FormFooter label={submitLabel} onPress={() => onSubmit(value)} />
    </View>
  );
};

export default FileWorklogForm;
