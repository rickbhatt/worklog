import FormFooter from "@/components/form-footer";
import FormInput from "@/components/form-input";
import { getCurrentDate } from "@/lib/utils";
import React from "react";
import { View } from "react-native";

interface CtrLogFormProps {
  workedAt: string | undefined;
  onChange: (workedAt: string) => void;
  onSubmit: () => void;
}

/** CTR is logged for record only, so the date is all it needs. */
const CtrLogForm = ({ workedAt, onChange, onSubmit }: CtrLogFormProps) => {
  return (
    <View className="flex-1">
      <View className="flex-1 px-5 pt-[17px]">
        <FormInput
          label="Worked on"
          name="workedAt"
          placeholder="Select a date"
          value={workedAt}
          onChange={(_, v) => onChange(String(v))}
          inputType="date"
          maxDate={new Date(getCurrentDate())}
        />
      </View>
      <FormFooter label="Save CTR" onPress={onSubmit} />
    </View>
  );
};

export default CtrLogForm;
