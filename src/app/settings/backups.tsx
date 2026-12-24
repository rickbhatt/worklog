import LoadingScreen from "@/components/loading-screen";
import ScreenHeader from "@/components/screen-header";
import StatusLoader from "@/components/status-loader";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ScrollView } from "@/components/ui/gesture-scroll";
import { Icon } from "@/components/ui/icon";
import { DetailRow, IconTile, ListGroup } from "@/components/ui/list-group";
import { Pill } from "@/components/ui/pill";
import { Screen } from "@/components/ui/screen";
import { Text } from "@/components/ui/text";
import { useAuth } from "@/contexts/AuthContext";
import { backupState, cloudAccount } from "@/db/schema";
import { useDb } from "@/hooks/useDb";
import { useLiveData } from "@/hooks/useLiveData";
import { backupDateTimeDisplay, formatBackupSize } from "@/lib/utils";
import {
  deleteAllDriveFiles,
  listAppDataFiles,
  uploadBackupToDrive,
} from "@/services/backupService";
import { eq } from "drizzle-orm";
import { useRouter } from "expo-router";
import { Check, CloudUpload } from "lucide-react-native";
import { useState } from "react";
import { Text as RNText, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const Backups = () => {
  const { isSignedIn, signOut } = useAuth();
  const [isUploading, setIsUploading] = useState(false);

  const db = useDb();

  const router = useRouter();

  const { bottom } = useSafeAreaInsets();

  const { data: cloudAccountInfo } = useLiveData(
    db.select().from(cloudAccount).limit(1),
  );
  const { data: backupStateInfo, isLoading } = useLiveData(
    db
      .select()
      .from(backupState)
      .where(eq(backupState.id, "gdrive_backup"))
      .limit(1),
  );

  const handleManualBackup = async () => {
    setIsUploading(true);
    try {
      await uploadBackupToDrive(db);
    } catch (error) {
      console.error(error);
    } finally {
      setIsUploading(false);
    }
  };

  const hasBackup = backupStateInfo.length > 0;

  if (isLoading) {
    return (
      <Screen header={<ScreenHeader title="Backups" backButtonVisible />}>
        <LoadingScreen />
      </Screen>
    );
  }

  return (
    <Screen header={<ScreenHeader title="Backups" backButtonVisible />}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerClassName="gap-[22px] px-5 pt-2"
        contentContainerStyle={{ paddingBottom: bottom + 24 }}
      >
        {isSignedIn ? (
          <>
            {/* status */}
            <Card raised className="items-center gap-3.5 rounded-[20px] px-5 py-6">
              <IconTile icon={CloudUpload} tone="success" size="lg" />
              <View className="items-center gap-1.5">
                {hasBackup ? (
                  <Pill icon={Check}>Backed up</Pill>
                ) : (
                  <Pill tone="neutral">Not backed up yet</Pill>
                )}
                <RNText className="mt-1 text-center font-manrope-extrabold text-[23px] leading-[30px] tracking-[-0.4px] text-foreground">
                  {hasBackup
                    ? backupDateTimeDisplay(backupStateInfo[0]?.lastBackupAt!)
                    : "No backups yet"}
                </RNText>
                <RNText className="note text-center">
                  {hasBackup
                    ? "Last backup to Google Drive"
                    : "Back up now to keep your logs safe"}
                </RNText>
              </View>
            </Card>

            {/* details */}
            <ListGroup>
              <DetailRow
                label="Backup size"
                value={
                  hasBackup
                    ? formatBackupSize(backupStateInfo[0]?.backupSize || 0)
                    : "—"
                }
              />
              <DetailRow
                label="Google account"
                value={cloudAccountInfo[0]?.accountEmail ?? "—"}
              />
            </ListGroup>

            <RNText className="note px-1">
              Your logs are saved to your Google Drive. Install Worklog on a
              new phone and sign in to restore them.
            </RNText>

            {isUploading ? (
              <StatusLoader message="Backing up…" />
            ) : (
              <Button onPress={handleManualBackup} disabled={isUploading}>
                <Icon
                  as={CloudUpload}
                  size={19}
                  strokeWidth={2.2}
                  className="text-foreground"
                />
                <Text>Back up now</Text>
              </Button>
            )}

            {__DEV__ && (
              <View className="gap-2.5">
                <Button
                  variant="secondary"
                  onPress={async () => {
                    let resop = await listAppDataFiles();
                    console.log(
                      "🚀 ~ Backups ~ resop:",
                      JSON.stringify(resop[0], null, 2),
                    );
                  }}
                >
                  <Text>List Drive Files</Text>
                </Button>
                <Button
                  variant="secondary"
                  onPress={async () => {
                    await deleteAllDriveFiles(db);
                  }}
                >
                  <Text>Delete Drive Files</Text>
                </Button>
                <Button variant="secondary" onPress={signOut}>
                  <Text>Sign out</Text>
                </Button>
              </View>
            )}
          </>
        ) : (
          <Card raised className="items-center gap-3.5 rounded-[20px] px-5 py-6">
            <IconTile icon={CloudUpload} tone="success" size="lg" />
            <RNText className="note text-center">
              Backup your logs to Google Drive storage. Sign in with your
              Google account to enable backup and restore.
            </RNText>
            <Button
              className="self-stretch"
              afterPress={() => router.push("/settings/manage-google-account")}
            >
              <Text>Manage Google account</Text>
            </Button>
          </Card>
        )}
      </ScrollView>
    </Screen>
  );
};

export default Backups;
