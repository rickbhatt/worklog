import { HeaderButton, TabTitle } from "@/components/screen-header";
import { useTabBarClearance } from "@/components/tab-bar";
import { ScrollView } from "@/components/ui/gesture-scroll";
import { ListGroup, ListRow } from "@/components/ui/list-group";
import { Screen } from "@/components/ui/screen";
import { getLatestTargetHour } from "@/db/queries/fileworklog.queries";
import { journals } from "@/db/schema";
import { useDb } from "@/hooks/useDb";
import { useLiveData } from "@/hooks/useLiveData";
import { count } from "drizzle-orm";
import { useRouter } from "expo-router";
import {
  BookMarked,
  Download,
  Settings,
  Target,
  Upload,
} from "lucide-react-native";
import React from "react";

const Manage = () => {
  const router = useRouter();

  const db = useDb();

  const bottomClearance = useTabBarClearance();

  const { data: targetData, isLoading: targetLoading } = useLiveData(getLatestTargetHour(db));

  const { data: journalCount } = useLiveData(
    db.select({ total: count() }).from(journals),
  );

  const target = targetData[0];
  const savedJids = journalCount[0]?.total ?? 0;

  return (
    <Screen>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerClassName="gap-[22px] px-5 pt-4"
        contentContainerStyle={{ paddingBottom: bottomClearance }}
      >
        <TabTitle
          title="Manage"
          right={
            <HeaderButton
              icon={Settings}
              label="Settings"
              afterPress={() => router.push("/settings")}
            />
          }
        />

        <ListGroup>
          <ListRow
            icon={Target}
            tone="violet"
            title="Target and hours"
            subtitle={
              target
                ? `${target.targetLepPages} LEP pages · ${target.smlTarget ? `${target.smlTarget} SML · ` : ""}${target.pagesPerHour} pages / hour`
                : targetLoading
                  ? "Loading…"
                  : "No target set yet"
            }
            onPress={() => router.push("/settings/target-hour")}
          />
          <ListRow
            icon={BookMarked}
            tone="sml"
            title="Manage JID"
            subtitle={
              savedJids > 0
                ? `${savedJids} saved journal ${savedJids === 1 ? "ID" : "IDs"}`
                : "Add, rename or delete journal IDs"
            }
            onPress={() => router.push("/settings/manage-jid")}
          />
          <ListRow
            icon={Download}
            tone="warning"
            title="Import data"
            subtitle="Load logs from a Google Sheet"
            onPress={() => router.push("/settings/import-data")}
          />
          <ListRow
            icon={Upload}
            tone="mnl"
            title="Export data"
            subtitle="Send logs to a Google Sheet"
            onPress={() => router.push("/settings/export-data")}
          />
        </ListGroup>
      </ScrollView>
    </Screen>
  );
};

export default Manage;
