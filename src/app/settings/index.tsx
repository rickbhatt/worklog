import ScreenHeader from "@/components/screen-header";
import { ScrollView } from "@/components/ui/gesture-scroll";
import { ListGroup, ListRow, SectionCaption } from "@/components/ui/list-group";
import { Screen } from "@/components/ui/screen";
import { useAuth } from "@/contexts/AuthContext";
import { backupState, cloudAccount } from "@/db/schema";
import { useAppInfo } from "@/hooks/useAppInfo";
import { useDb } from "@/hooks/useDb";
import { useLiveData } from "@/hooks/useLiveData";
import { backupDateTimeDisplay } from "@/lib/utils";
import { eq } from "drizzle-orm";
import { useRouter } from "expo-router";
import { CircleUserRound, CloudUpload } from "lucide-react-native";
import React from "react";
import { Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const Settings = () => {
  const router = useRouter();

  const db = useDb();

  const { bottom } = useSafeAreaInsets();

  const { isSignedIn } = useAuth();

  const { appName, appVersion, currentYear } = useAppInfo();

  const { data: cloudAccountInfo, isLoading: accountLoading } = useLiveData(
    db.select().from(cloudAccount).limit(1),
  );

  const { data: backupStateInfo, isLoading: backupLoading } = useLiveData(
    db
      .select()
      .from(backupState)
      .where(eq(backupState.id, "gdrive_backup"))
      .limit(1),
  );

  const email = isSignedIn ? cloudAccountInfo[0]?.accountEmail : undefined;
  const lastBackupAt = backupStateInfo[0]?.lastBackupAt;

  return (
    <Screen header={<ScreenHeader title="Settings" backButtonVisible />}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerClassName="gap-[22px] px-5 pt-2"
        contentContainerStyle={{ paddingBottom: bottom + 24 }}
      >
        <View className="gap-[9px]">
          <SectionCaption>Account &amp; backup</SectionCaption>
          <ListGroup>
            <ListRow
              icon={CircleUserRound}
              tone="mnl"
              title="Google account"
              subtitle={email ?? (accountLoading ? "Loading…" : "Not signed in")}
              onPress={() => router.push("/settings/manage-google-account")}
            />
            <ListRow
              icon={CloudUpload}
              tone="success"
              title="Backups"
              subtitle={
                lastBackupAt
                  ? `Last backup ${backupDateTimeDisplay(lastBackupAt)}`
                  : backupLoading
                    ? "Loading…"
                    : "No backups yet"
              }
              onPress={() => router.push("/settings/backups")}
            />
          </ListGroup>
        </View>

        <Text className="caption text-center">
          {appName} v{appVersion} · © {currentYear}
        </Text>
      </ScrollView>
    </Screen>
  );
};

export default Settings;
