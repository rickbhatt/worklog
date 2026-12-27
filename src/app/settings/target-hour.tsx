import LoadingScreen from "@/components/loading-screen";
import TargetAndHourForm from "@/components/bottomsheets/target-and-hour-formsheet";
import UpdateSmlLogsSheet from "@/components/bottomsheets/update-sml-logs-bottomsheet";
import ScreenHeader from "@/components/screen-header";
import { Button } from "@/components/ui/button";
import { Card, HeroCard } from "@/components/ui/card";
import { FlatList } from "@/components/ui/gesture-scroll";
import { Icon } from "@/components/ui/icon";
import { IconButton } from "@/components/ui/icon-button";
import { SectionCaption } from "@/components/ui/list-group";
import { Pill } from "@/components/ui/pill";
import { Screen } from "@/components/ui/screen";
import { Text } from "@/components/ui/text";
import { deleteTargetInfoById } from "@/db/mutations/fileworklog.mutations";
import { getAllTargetHour } from "@/db/queries/fileworklog.queries";
import { useDb } from "@/hooks/useDb";
import { useLiveData } from "@/hooks/useLiveData";
import { DEFAULT_SML_PAGES, getSmlPages } from "@/lib/split-file";
import { formatDateTime } from "@/lib/utils";
import { BottomSheetModal } from "@gorhom/bottom-sheet";
import { Pencil, Plus, Trash2 } from "lucide-react-native";
import React, { useRef } from "react";
import { Text as RNText, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { TargetInfoSelectType } from "type";

/** The active (latest) target: yellow card, badge, big numbers. */
const ActiveTarget = ({
  item,
  onEdit,
  onDelete,
}: {
  item: TargetInfoSelectType;
  onEdit: () => void;
  onDelete: () => void;
}) => (
  <HeroCard className="gap-4 px-[18px] pb-5 pt-[18px]">
    <View className="flex-row items-start justify-between">
      <View className="gap-1.5">
        <Pill tone="surface" className="self-start">
          Active
        </Pill>
        <RNText className="font-manrope-bold text-[13px] text-foreground">
          Since {formatDateTime(item.createdAt).shortDateWithYear}
        </RNText>
      </View>
      <View className="flex-row gap-2.5">
        <IconButton
          icon={Trash2}
          tone="delete"
          label="Delete active target"
          onPress={onDelete}
        />
        <IconButton
          icon={Pencil}
          label="Edit active target"
          onPress={onEdit}
        />
      </View>
    </View>
    <View className="flex-row gap-3">
      {[
        { value: item.targetLepPages, unit: "LEP pages / day" },
        ...(item.smlTarget
          ? [{ value: item.smlTarget, unit: "SML files / day" }]
          : []),
        { value: item.pagesPerHour, unit: "pages / hour" },
      ].map(({ value, unit }) => (
        <View key={unit} className="flex-1 gap-0.5">
          <RNText className="font-manrope-extrabold text-[44px] leading-[48px] tracking-[-1.5px] tabular-nums text-foreground">
            {value}
          </RNText>
          <RNText className="font-manrope-bold text-[13px] text-foreground">
            {unit}
          </RNText>
        </View>
      ))}
    </View>
    <RNText className="font-manrope-bold text-[13px] text-foreground">
      1 SML file = {getSmlPages(item)} LEP pages
    </RNText>
  </HeroCard>
);

const TargetAndHour = () => {
  const db = useDb();

  const { bottom } = useSafeAreaInsets();

  const { data, isLoading } = useLiveData(getAllTargetHour(db));

  const targetAndHourFormRef = useRef<BottomSheetModal>(null);
  const editFormRef = useRef<BottomSheetModal>(null);
  const updateSmlRef = useRef<BottomSheetModal>(null);

  const handleFormSheetTrigger = () => {
    targetAndHourFormRef?.current?.present();
  };

  const handleDeleteTarget = async (id: string) => {
    try {
      await deleteTargetInfoById(db, id);
    } catch (error) {
      console.error("Failed to delete target and hour", error);
    }
  };

  // newest first: [0] is active, the rest are previous targets
  const [active, ...previous] = data;

  // Old SML logs only need updating once an SML file counts as something else.
  const smlPages = getSmlPages(active);
  const canUpdateSml = smlPages !== DEFAULT_SML_PAGES;

  const renderItem = ({
    item,
    index,
  }: {
    item: TargetInfoSelectType;
    index: number;
  }) => {
    // a previous target ran until the next newer one started
    const newer = index === 0 ? active : previous[index - 1];
    return (
      <Card className="flex-row items-center gap-3 py-[13px] pl-4 pr-3">
        <View className="min-w-0 flex-1 gap-0.5">
          <RNText className="font-manrope-bold text-[15px] tabular-nums text-foreground">
            {item.targetLepPages} LEP pages ·{" "}
            {item.smlTarget ? `${item.smlTarget} SML · ` : ""}
            {item.pagesPerHour} pages / hour
          </RNText>
          <RNText numberOfLines={1} className="caption">
            {formatDateTime(item.createdAt).shortDateWithYear} –{" "}
            {formatDateTime(newer?.createdAt).shortDateWithYear}
          </RNText>
        </View>
        <IconButton
          icon={Trash2}
          tone="delete"
          label="Delete target"
          onPress={() => handleDeleteTarget(item.id)}
        />
      </Card>
    );
  };

  return (
    <>
      <Screen
        header={
          <ScreenHeader
            title="Target and hours"
            backButtonVisible
            right={
              <Button size="sm" onPress={handleFormSheetTrigger}>
                <Icon
                  as={Plus}
                  size={19}
                  strokeWidth={2.2}
                  className="text-foreground"
                />
                <Text>New</Text>
              </Button>
            }
          />
        }
      >
        <FlatList
          keyExtractor={(item) => item.id}
          data={previous}
          className="flex-1"
          contentContainerClassName="gap-3 px-5 pt-2"
          contentContainerStyle={{ paddingBottom: bottom + 24 }}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            active ? (
              <View className="gap-[22px]">
                <ActiveTarget
                  item={active}
                  onEdit={() => editFormRef.current?.present()}
                  onDelete={() => handleDeleteTarget(active.id)}
                />
                {canUpdateSml && (
                  <Button
                    variant="secondary"
                    size="card"
                    onPress={() => updateSmlRef.current?.present()}
                  >
                    <Text>Update old SML logs</Text>
                  </Button>
                )}
                {previous.length > 0 && (
                  <SectionCaption>Previous</SectionCaption>
                )}
              </View>
            ) : null
          }
          renderItem={renderItem}
          ListEmptyComponent={
            active ? null : isLoading ? (
              <View className="pt-16">
                <LoadingScreen />
              </View>
            ) : (
              <View className="items-center gap-1 pt-16">
                <RNText className="section-title">
                  No targets and hours yet
                </RNText>
                <RNText className="note">
                  Tap New to add your daily target
                </RNText>
              </View>
            )
          }
        />
      </Screen>

      <TargetAndHourForm ref={targetAndHourFormRef} />
      {active && (
        <TargetAndHourForm key={active.id} ref={editFormRef} target={active} />
      )}
      {canUpdateSml && (
        <UpdateSmlLogsSheet ref={updateSmlRef} smlPages={smlPages} />
      )}
    </>
  );
};

export default TargetAndHour;
