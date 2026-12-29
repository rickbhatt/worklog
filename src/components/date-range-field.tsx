import { Icon } from "@/components/ui/icon";
import { PressableScale } from "@/components/ui/pressable";
import { cn, formatDateTime } from "@/lib/utils";
import DateTimePicker from "@react-native-community/datetimepicker";
import { ArrowRight, Calendar } from "lucide-react-native";
import React, { useState } from "react";
import { Text, View } from "react-native";

type Field = "start" | "end";

/**
 * One combined date range field: [calendar] From → To. Each half opens the
 * native date picker; values are ISO (yyyy-MM-dd) strings.
 */
const DateRangeField = ({
  label,
  start,
  end,
  maxDate,
  onChange,
}: {
  label?: string;
  start: string | undefined;
  end: string | undefined;
  maxDate?: Date;
  onChange: (field: Field, value: string) => void;
}) => {
  const [openField, setOpenField] = useState<Field | null>(null);

  const Half = ({ field, value }: { field: Field; value?: string }) => (
    <PressableScale
      onPress={() => setOpenField(field)}
      accessibilityRole="button"
      accessibilityLabel={`${field === "start" ? "From" : "To"} date, ${value ?? "not set"}`}
      className="h-full flex-1 items-center justify-center"
    >
      <Text className="font-manrope-semibold text-xs text-muted">
        {field === "start" ? "From" : "To"}
      </Text>
      <Text
        numberOfLines={1}
        className={cn(
          "font-manrope-extrabold text-[15px]",
          value ? "text-foreground" : "text-placeholder",
        )}
      >
        {value ? formatDateTime(value).shortDateWithYear : "Select date"}
      </Text>
    </PressableScale>
  );

  const current = openField === "start" ? start : end;

  return (
    <View className="form-group">
      {label ? <Text className="form-label">{label}</Text> : null}
      <View className="h-[62px] flex-row items-center gap-2 rounded-[14px] border-[1.5px] border-ink bg-surface px-3.5">
        <Icon
          as={Calendar}
          size={18}
          strokeWidth={2}
          className="text-foreground"
        />
        <Half field="start" value={start} />
        <Icon
          as={ArrowRight}
          size={17}
          strokeWidth={2.2}
          className="text-foreground"
        />
        <Half field="end" value={end} />
      </View>

      {openField && (
        <DateTimePicker
          value={current ? new Date(current) : new Date()}
          mode="date"
          display="calendar"
          maximumDate={maxDate}
          onChange={(event, selectedDate) => {
            const field = openField;
            setOpenField(null);
            // Android passes the initial date on cancel too; only "set" is a pick.
            if (event.type === "set" && selectedDate) {
              onChange(field, formatDateTime(selectedDate).dateToISOString);
            }
          }}
        />
      )}
    </View>
  );
};

export default DateRangeField;
