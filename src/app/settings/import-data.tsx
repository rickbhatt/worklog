import FormInput from "@/components/form-input";
import ScreenHeader from "@/components/screen-header";
import StatusLoader from "@/components/status-loader";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { IconTile, ListGroup } from "@/components/ui/list-group";
import { Screen } from "@/components/ui/screen";
import { Text } from "@/components/ui/text";
import { useDb } from "@/hooks/useDb";
import { useRouter } from "expo-router";
import { Table } from "lucide-react-native";

import QrScanner from "@/components/qrscanner/qr-scanner";
import { useAuth } from "@/contexts/AuthContext";
import { createBulkFileLogs } from "@/db/mutations/fileworklog.mutations";
import {
  ensureSheetExists,
  extractSpreadsheetId,
  validateHeaders,
} from "@/lib/utils";
import { getAccessToken } from "@/services/googleAuthService";
import React, { useState } from "react";
import { ScrollView } from "@/components/ui/gesture-scroll";
import { Text as RNText, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { snackbar } from "@/lib/snackbar";

// Required sheet columns, in order, with the existing hint text.
const REQUIRED_COLUMNS = [
  { name: "Date", hint: "yyyy-mm-dd" },
  { name: "JID", hint: "Journal ID" },
  { name: "AID", hint: "Article ID" },
  { name: "Pages", hint: "Number of pages. For sml pages = LEP target ÷ SML target, rounded; for nd-sml pages = 0" },
  { name: "File type", hint: "manual/nd-sml/sml" },
  { name: "Minutes", hint: "Time taken in minutes; for nd-sml time = 0" },
  { name: "Compensated file", hint: "yes/no (optional)" },
  { name: "QC file", hint: "yes/no (optional)" },
  { name: "MDC", hint: "Mandatory checks, yes/no (optional)" },
  {
    name: "Total pages",
    hint: "Only for a file split over several days: pages in the whole file, on each day's row (optional)",
  },
];

const ImportData = () => {
  const { isSignedIn } = useAuth();
  const db = useDb();
  const router = useRouter();
  const [gsheetUrl, setGsheetUrl] = useState<string | null>(null);
  const [sheetName, setSheetName] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { bottom } = useSafeAreaInsets();

  const handleOnChangeText = (fieldName: string, rawValue: string | number) => {
    if (typeof rawValue !== "string") return;
    switch (fieldName) {
      case "gsheet_url":
        setGsheetUrl(rawValue);
        break;
      case "sheet_name":
        setSheetName(rawValue);
        break;
    }
  };

  const handleSubmit = async () => {
    if (!gsheetUrl || !sheetName) {
      snackbar.info("Both sheet url and sheet name are required");
      return;
    }
    setIsLoading(true);

    const accessToken = await getAccessToken();

    if (!accessToken) {
      snackbar.error("Could not fetch access token");
      return;
    }

    const spreadsheetId = extractSpreadsheetId(gsheetUrl);

    try {
      await ensureSheetExists({
        accessToken: accessToken,
        spreadsheetId: spreadsheetId,
        sheetName: sheetName,
      });

      const res = await fetch(
        `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodeURIComponent(
          sheetName,
        )}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
      );
      const data = await res.json();

      if (!data?.values)
        throw new Error("No data found. Error in link or the sheet name");

      const headers = data.values[0];

      if (!headers || !validateHeaders(data.values))
        throw new Error(
          "Invalid sheet format. Headers are missing or incorrect.",
        );

      const gSheetLogData = data?.values?.slice(1);
      const compensatedFileIndex = headers.indexOf("Compensated file");
      const qcFileIndex = headers.indexOf("QC file");
      const mdcIndex = headers.indexOf("MDC");
      const totalPagesIndex = headers.indexOf("Total pages");
      const parseBooleanCell = (value: unknown) =>
        ["1", "true", "yes", "y"].includes(
          value?.toString().trim().toLowerCase() ?? "",
        )
          ? 1
          : 0;

      const insertValues = gSheetLogData?.map((item: any) => {
        const fileType = item[4];
        const isCompensatedFile = parseBooleanCell(item[compensatedFileIndex]);
        const isQcFile = parseBooleanCell(item[qcFileIndex]);
        const isMdc = mdcIndex === -1 ? 0 : parseBooleanCell(item[mdcIndex]);

        // A total that isn't more than the row's own pages means no split.
        const total = Number(item[totalPagesIndex]);
        const isSplit = fileType !== "nd-sml" && total > Number(item[3]);

        return {
          workedAt: item[0],
          journalId: item[1],
          articleId: item[2],
          lepPages: Number(item[3]),
          totalPages: isSplit ? total : null,
          isSml: fileType === "manual" ? 0 : 1,
          isND: fileType === "nd-sml" ? 1 : 0,
          timeTaken: Number(item[5]),
          isCompensatedFile,
          isQcFile,
          isMdc,
        };
      });

      const { inserted, skipped } = await createBulkFileLogs(db, insertValues);
      const skippedNote = skipped
        ? ` Skipped ${skipped} duplicate ${skipped === 1 ? "log" : "logs"}.`
        : "";
      if (inserted === 0) {
        snackbar.info(`Nothing new to import.${skippedNote}`);
      } else {
        snackbar.success(
          `Imported ${inserted} ${inserted === 1 ? "log" : "logs"}.${skippedNote}`,
        );
      }
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Failed to load data from Google sheet.";
      snackbar.error(message);
    } finally {
      setIsLoading(false);
      setGsheetUrl(null);
      setSheetName(null);
    }
  };

  return (
    <Screen header={<ScreenHeader title="Import data" backButtonVisible />}>
      {isSignedIn ? (
        <>
          {!isLoading ? (
            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              className="flex-1"
              contentContainerClassName="gap-5 px-5 pt-2"
              contentContainerStyle={{ paddingBottom: bottom + 24 }}
            >
              {/* form */}
              <Card className="gap-4 p-4">
                <View className="form-group">
                  <RNText className="form-label">Sheet URL</RNText>
                  <QrScanner value={gsheetUrl} onScan={setGsheetUrl} />
                </View>
                <FormInput
                  label="Sheet name"
                  name="sheet_name"
                  placeholder="Sheet1"
                  onChange={handleOnChangeText}
                  value={sheetName}
                />
                <Button onPress={handleSubmit}>
                  <Text>Load data</Text>
                </Button>
              </Card>

              {/* instructions */}
              <View className="gap-2.5">
                <RNText accessibilityRole="header" className="section-title px-1">
                  Before you import
                </RNText>
                <RNText className="note px-1">
                  Sign in with the Google account that has access to the sheet,
                  and check the sheet name is correct. The sheet must contain
                  these columns, in this order:
                </RNText>
                <ListGroup className="mt-2.5">
                  {REQUIRED_COLUMNS.map((column, index) => (
                    <View
                      key={column.name}
                      className="flex-row items-start gap-3 px-3.5 py-[11px]"
                    >
                      <View className="h-7 w-7 items-center justify-center rounded-[9px] border-[1.5px] border-ink bg-accent-soft">
                        <RNText className="font-manrope-extrabold text-[13px] tabular-nums text-foreground">
                          {index + 1}
                        </RNText>
                      </View>
                      <View className="min-w-0 flex-1 gap-px">
                        <RNText className="font-manrope-bold text-[15px] text-foreground">
                          {column.name}
                        </RNText>
                        <RNText className="caption leading-[18px]">{column.hint}</RNText>
                      </View>
                    </View>
                  ))}
                </ListGroup>
              </View>
            </ScrollView>
          ) : (
            <View className="flex-1 items-center justify-center gap-5 px-[60px] pb-24">
              <IconTile icon={Table} tone="warning" size="lg" />
              <StatusLoader message="Importing data…" />
            </View>
          )}
        </>
      ) : (
        <View className="gap-5 px-5 pt-2">
          <RNText className="body text-muted">
            Please sign in with your Google account to import data from Google
            Sheets.
          </RNText>
          <Button afterPress={() => router.push("/settings/manage-google-account")}>
            <Text>Manage Google account</Text>
          </Button>
        </View>
      )}
    </Screen>
  );
};

export default ImportData;
