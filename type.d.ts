import { attendanceOverrides } from "@/db/models/attendance.schema";
import { ctrLogs } from "@/db/models/ctr.schema";
import { fileLogs, targetInfo } from "@/db/models/log.schema";
import * as schema from "@/db/schema";
import { cloudAccount } from "@/db/schema";

import {
  AntDesign,
  Entypo,
  Feather,
  FontAwesome,
  Foundation,
  Ionicons,
  MaterialCommunityIcons,
  MaterialIcons,
} from "@expo/vector-icons";
import { BaseSQLiteDatabase } from "drizzle-orm/sqlite-core";
import { SQLiteRunResult } from "expo-sqlite";

export type IconFamily =
  | "MaterialCommunityIcons"
  | "Ionicons"
  | "FontAwesome"
  | "AntDesign"
  | "Entypo"
  | "MaterialIcons"
  | "Feather"
  | "Foundation";

export type DynamicIconProps =
  | {
      family: Extract<IconFamily, "MaterialCommunityIcons">;
      name: React.ComponentProps<typeof MaterialCommunityIcons>["name"];
      size?: number;
      color?: string;
    }
  | {
      family: Extract<IconFamily, "Ionicons">;
      name: React.ComponentProps<typeof Ionicons>["name"];
      size?: number;
      color?: string;
    }
  | {
      family: Extract<IconFamily, "AntDesign">;
      name: React.ComponentProps<typeof AntDesign>["name"];
      size?: number;
      color?: string;
    }
  | {
      family: Extract<IconFamily, "FontAwesome">;
      name: React.ComponentProps<typeof FontAwesome>["name"];
      size?: number;
      color?: string;
    }
  | {
      family: Extract<IconFamily, "Entypo">;
      name: React.ComponentProps<typeof Entypo>["name"];
      size?: number;
      color?: string;
    }
  | {
      family: Extract<IconFamily, "MaterialIcons">;
      name: React.ComponentProps<typeof MaterialIcons>["name"];
      size?: number;
      color?: string;
    }
  | {
      family: Extract<IconFamily, "Feather">;
      name: React.ComponentProps<typeof Feather>["name"];
      size?: number;
      color?: string;
    }
  | {
      family: Extract<IconFamily, "Foundation">;
      name: React.ComponentProps<typeof Foundation>["name"];
      size?: number;
      color?: string;
    };

export type InputModeOptions =
  | "none"
  | "text"
  | "decimal"
  | "numeric"
  | "tel"
  | "search"
  | "email"
  | "url";

/** isSplit is form-only: the "Continues another day" chip. */
export type FileWorklogFormData = Partial<FileLogsCreateInput> & {
  isSplit?: boolean;
};

export interface FileWorklogFormProps {
  value: FileWorklogFormData;
  onChange: React.Dispatch<React.SetStateAction<FileWorklogFormData>>;
  onSubmit: (data: FileWorklogFormData) => void;
  /** Other days this file is already logged on. The file stays split while there are any. */
  otherParts?: { lepPages: number }[];
  /** Text on the submit button. Defaults to "Save log". */
  submitLabel?: string;
}

interface ScreenHeaderProps {
  title: string;
  backButtonVisible?: boolean;
  right?: React.ReactNode;
}

export type FileLogsCreateInput = Omit<
  FileLogsInsertType,
  "id" | "createdAt" | "updatedAt"
>;

export interface FileLogsSection {
  title: string;
  totalLepPages: number;
  data: FileLogsListItemType[];
  /** The CTR analysis logged for this day, if any. */
  ctr?: CtrLogsSelectType;
}

export interface AlertDialogBoxProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  description?: string;
  cancelText?: string;
  actionText?: string;
  /** The action deletes something: solid red instead of yellow. */
  destructive?: boolean;
  onAction?: () => void;
}

export type FileLogsInsertType = typeof fileLogs.$inferInsert;
export type FileLogsUpdateType = typeof fileLogs.$inferUpdate;
export type FileLogsSelectType = typeof fileLogs.$inferSelect;
export type CtrLogsSelectType = typeof ctrLogs.$inferSelect;
export type FileLogsListItemType = Pick<
  FileLogsSelectType,
  | "id"
  | "journalId"
  | "articleId"
  | "timeTaken"
  | "lepPages"
  | "totalPages"
  | "workedAt"
  | "isSml"
  | "isOT"
  | "isND"
  | "isCompensatedFile"
  | "isQcFile"
  | "isMdc"
>;
export type TargetInfoSelectType = typeof targetInfo.$inferSelect;
export type TargetInfoInsertType = typeof targetInfo.$inferInsert;
export type CloudAccountInsertType = typeof cloudAccount.$inferInsert;

export type TargetInfoCreateType = Omit<
  TargetInfoInsertType,
  "id" | "createdAt" | "updatedAt"
>;

export type AttendanceOverrideSelectType =
  typeof attendanceOverrides.$inferSelect;
export type AttendanceOverrideInsertType =
  typeof attendanceOverrides.$inferInsert;

export type AttendanceOverrideCreateType = Omit<
  AttendanceOverrideInsertType,
  "createdAt" | "updatedAt"
>;

type FieldNameFrom<T> = Extract<keyof T, string>;

export type FieldName<TExtraFields extends Record<string, unknown> = Record<never, never>> =
  | FieldNameFrom<FileLogsInsertType>
  | FieldNameFrom<TargetInfoInsertType>
  | FieldNameFrom<TExtraFields>;

export type RequiredField<T> = {
  key: keyof T;
  message: string;
};

export type Db = BaseSQLiteDatabase<"sync", SQLiteRunResult, typeof schema>;

interface HorzLoaderProps {
  loading?: boolean;
  duration?: number;
  className?: string;
  trackClassName?: string;
  indicatorClassName?: string;
}

type SheetRow = [
  string | undefined,
  string,
  number | "SML" | "ND-SML" | "",
  number | "SML" | "ND-SML" | "",
  "",
  string,
  totalPages?: number,
];
type SheetData = SheetRow[];

type SheetExportData = (SheetRow | string[])[];
