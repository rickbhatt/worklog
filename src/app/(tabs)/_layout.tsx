import AlertDialogBox from "@/components/alert-dialogbox";
import TabBar from "@/components/tab-bar";
import { checkTargetInfoExists } from "@/db/queries/fileworklog.queries";
import { useDb } from "@/hooks/useDb";
import { COLORS } from "@/theme/tokens";
import { Tabs, useRouter } from "expo-router";
import { useState } from "react";

const TabsLayout = () => {
  const [isTargetAlertOpen, setIsTargetAlertOpen] = useState<boolean>(false);

  const router = useRouter();

  const db = useDb();

  // A log needs a target to be measured against.
  const handleCreate = async () => {
    const latestTargetInfo = await checkTargetInfoExists(db);
    if (!latestTargetInfo) {
      setIsTargetAlertOpen(true);
    } else {
      router.push("/work-log/create");
    }
  };

  return (
    <>
      <Tabs
        tabBar={(props) => <TabBar {...props} onCreate={handleCreate} />}
        screenOptions={{
          // Tab screens render their own title (see TabTitle).
          headerShown: false,
          sceneStyle: { backgroundColor: COLORS.bg },
        }}
      >
        <Tabs.Screen name="index" options={{ title: "History" }} />
        <Tabs.Screen name="insights" options={{ title: "Insights" }} />
        <Tabs.Screen name="manage" options={{ title: "Manage" }} />
      </Tabs>
      <AlertDialogBox
        open={isTargetAlertOpen}
        onOpenChange={setIsTargetAlertOpen}
        title="LEP target not set"
        description="You need to set a LEP target first"
        cancelText="Cancel"
        actionText="Okay"
        onAction={() => router.push("/settings/target-hour")}
      />
    </>
  );
};

export default TabsLayout;
