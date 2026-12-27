import FormInput from "@/components/form-input";
import { Button } from "@/components/ui/button";
import { sheetStyles, useSheetBottomPadding } from "@/components/ui/sheet";
import { Text } from "@/components/ui/text";
import {
  createTargetInfo,
  updateTargetInfoById,
} from "@/db/mutations/fileworklog.mutations";
import { useDb } from "@/hooks/useDb";
import { getSmlPages } from "@/lib/split-file";
import { validateForm } from "@/lib/utils";
import { BottomSheetModal, BottomSheetView } from "@gorhom/bottom-sheet";
import React, { RefObject, useState } from "react";
import { Text as RNText, View } from "react-native";
import { snackbar } from "@/lib/snackbar";
import { TargetInfoCreateType, TargetInfoSelectType } from "type";

const initialValues = (
  target?: TargetInfoSelectType,
): Partial<TargetInfoCreateType> => ({
  targetLepPages: target?.targetLepPages,
  smlTarget: target?.smlTarget,
  pagesPerHour: target?.pagesPerHour,
});

/** Sheet for a new target, or for editing `target` when it's given. */
const TargetAndHourForm = ({
  ref,
  target,
}: {
  ref: RefObject<BottomSheetModal | null>;
  target?: TargetInfoSelectType;
}) => {
  const [formData, setFormData] = useState(() => initialValues(target));

  const db = useDb();

  const bottomPadding = useSheetBottomPadding();

  const handleOnChange = (fieldName: string, rawValue: number | string) => {
    setFormData({
      ...formData,
      [fieldName]: rawValue,
    });
  };

  const handleOnSubmit = async () => {
    const requiredFields = [
      { key: "targetLepPages", message: "Please enter target LEP pages" },
      { key: "smlTarget", message: "Please enter SML target" },
      { key: "pagesPerHour", message: "Please enter pages per hour" },
    ] as const;

    const missingField = validateForm(formData, requiredFields);

    if (missingField) {
      snackbar.error(missingField.message);
      return;
    }

    if (!(Number(formData.smlTarget) > 0)) {
      snackbar.error("SML target must be at least 1");
      return;
    }

    const payload: TargetInfoCreateType = {
      targetLepPages: formData.targetLepPages!,
      smlTarget: formData.smlTarget!,
      pagesPerHour: formData.pagesPerHour!,
    };

    try {
      if (target) {
        await updateTargetInfoById(db, target.id, payload);
        snackbar.success("Target and hour updated successfully");
      } else {
        await createTargetInfo(db, payload);
        snackbar.success("Target and hour created successfully");
      }
      ref?.current?.close();
    } catch (error) {
      const message = `Failed to ${target ? "update" : "create"} target and hour`;
      console.error(message, error);
      snackbar.error(message);
    }
  };

  return (
    <BottomSheetModal
      ref={ref}
      name={target ? "edit-target" : "new-target"}
      // drop unsaved input, so the sheet always opens on the saved values
      onDismiss={() => setFormData(initialValues(target))}
      {...sheetStyles}
      enableDynamicSizing
    >
      <BottomSheetView
        className="gap-5 px-5 pt-2"
        style={{ paddingBottom: bottomPadding }}
      >
        <View className="gap-1">
          <RNText className="title-sheet">
            {target ? "Edit target" : "New target"}
          </RNText>
          <RNText className="note">
            {target
              ? "Changes the active target. Logs already saved keep their pages."
              : "Applies from today and replaces the active target."}
          </RNText>
        </View>

        <View className="flex-row gap-3">
          <FormInput
            label="LEP pages / day"
            name="targetLepPages"
            onChange={handleOnChange}
            maxLength={2}
            placeholder="63"
            inputMode="numeric"
            autoFocus
            value={formData.targetLepPages}
            rowMode
          />
          <FormInput
            label="SML files / day"
            name="smlTarget"
            onChange={handleOnChange}
            maxLength={2}
            placeholder="4"
            inputMode="numeric"
            value={formData.smlTarget}
            rowMode
          />
        </View>

        {Number(formData.targetLepPages) > 0 &&
          Number(formData.smlTarget) > 0 && (
            <RNText className="caption">
              Each new SML file counts as {getSmlPages(formData)}{" "}
              LEP pages
            </RNText>
          )}

        <View className="flex-row gap-3">
          <FormInput
            label="Pages / hour"
            name="pagesPerHour"
            onChange={handleOnChange}
            maxLength={2}
            placeholder="9"
            inputMode="numeric"
            value={formData.pagesPerHour}
            rowMode
          />
        </View>

        <Button onPress={handleOnSubmit}>
          <Text>{target ? "Update target" : "Save target"}</Text>
        </Button>
      </BottomSheetView>
    </BottomSheetModal>
  );
};

export default TargetAndHourForm;
