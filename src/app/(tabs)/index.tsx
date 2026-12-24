import FilterLogsBottomSheetModal from "@/components/bottomsheets/filter-logs-bottomsheet";
import CtrCard from "@/components/ctr-card";
import LoadingScreen from "@/components/loading-screen";
import LogCard from "@/components/log-card";
import MonthPill from "@/components/month-pill";
import { TabTitle } from "@/components/screen-header";
import { useTabBarClearance } from "@/components/tab-bar";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { StatusPill } from "@/components/ui/pill";
import { Screen } from "@/components/ui/screen";
import {
  getFileLogs,
  getLatestTargetHour,
  getSplitFileParts,
} from "@/db/queries/fileworklog.queries";
import { getCtrLogs } from "@/db/queries/ctr.queries";
import { useDb } from "@/hooks/useDb";
import { useLiveData } from "@/hooks/useLiveData";
import { useDebounce } from "@/hooks/useDebounce";
import { buildSplitProgress, SplitProgress } from "@/lib/split-file";
import { calcTargetPagePercent, formatDayLabel, getMonthRange } from "@/lib/utils";
import { BottomSheetModal } from "@gorhom/bottom-sheet";

import { useLocalSearchParams, useRouter } from "expo-router";

import { FlatList } from "@/components/ui/gesture-scroll";
import { Search } from "lucide-react-native";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Text, View } from "react-native";
import { FileLogsListItemType, FileLogsSection } from "type";

const ListHeader = ({
  currentMonth,
  currentYear,
  bottomSheetRef,
}: {
  currentMonth: number;
  currentYear: number;
  bottomSheetRef: React.RefObject<BottomSheetModal | null>;
}) => {
  const [selectedMonth, setSelectedMonth] = useState<string | undefined>(
    currentMonth.toString(),
  );

  const [query, setQuery] = useState<string | null>(null);

  const debouncedQuery = useDebounce({ value: query });

  const router = useRouter();

  const onSelectChange = (value: string | number) => {
    setSelectedMonth(value.toString());
    const monthRange = getMonthRange(value.toString(), currentYear.toString());

    router.replace({
      pathname: "/(tabs)",
      params: {
        startDate: monthRange.start,
        endDate: monthRange.end,
      },
    });
  };

  useEffect(() => {
    if (debouncedQuery !== null) {
      if (debouncedQuery === "") {
        const monthRange = getMonthRange(
          selectedMonth!,
          currentYear.toString(),
        );
        router.replace({
          pathname: "/(tabs)",
          params: {
            startDate: monthRange.start,
            endDate: monthRange.end,
          },
        });
      }

      if (!debouncedQuery.includes("-")) return;

      const [journalId, articleId] = debouncedQuery.split("-");
      if (!articleId) return;

      router.replace({
        pathname: "/(tabs)",
        params: {
          journalId,
          articleId,
        },
      });
    }
  }, [debouncedQuery]);

  return (
    <View className="gap-5 pb-1">
      <TabTitle
        title="History"
        right={<MonthPill month={selectedMonth} onChange={onSelectChange} />}
      />
      <Input
        left={
          <Icon
            as={Search}
            size={18}
            strokeWidth={2.2}
            className="text-foreground"
          />
        }
        accessibilityLabel="Search logs"
        placeholder="Search JournalID-ArticleID"
        value={query ?? ""}
        onChangeText={setQuery}
        maxLength={10}
        autoCapitalize="characters"
        returnKeyType="search"
        containerClassName="px-4"
        radius={16}
        className="font-manrope-semibold text-[15px]"
      />
    </View>
  );
};

/** One day: label, page total + status pill, then all entries in one card. */
const DayGroup = ({
  section,
  targetLepPages,
  splitProgress,
}: {
  section: FileLogsSection;
  targetLepPages: number;
  splitProgress: Map<string, SplitProgress>;
}) => {
  const percent = Number(
    calcTargetPagePercent({
      targetLepPages: targetLepPages ?? 0,
      lepPages: section?.totalLepPages ?? 0,
    }),
  );

  return (
    <View className="mt-1 gap-2.5">
      <View className="flex-row items-center justify-between px-1">
        <Text accessibilityRole="header" className="section-title">
          {formatDayLabel(section.title)}
        </Text>
        {/* A CTR-only day has no pages, so it gets no page total or status. */}
        {section.data.length > 0 && (
          <View className="flex-row items-center gap-2.5">
            <View className="flex-row items-baseline gap-1">
              <Text className="number text-[17px]">
                {section.totalLepPages}
              </Text>
              <Text className="font-manrope-semibold text-xs leading-4 text-muted">
                pages
              </Text>
            </View>
            <StatusPill percent={percent} />
          </View>
        )}
      </View>
      <Card className="overflow-hidden">
        {section.data.map((item: FileLogsListItemType, index: number) => (
          <View key={item.id} className={index > 0 ? "border-t-[1.5px] border-line" : ""}>
            <LogCard item={item} progress={splitProgress.get(item.id)} />
          </View>
        ))}
        {section.ctr && (
          <View className={section.data.length > 0 ? "border-t-[1.5px] border-line" : ""}>
            <CtrCard ctr={section.ctr} />
          </View>
        )}
      </Card>
    </View>
  );
};

const History = () => {
  //! might revisit the logic of initial redirection with params
  const { journalId, articleId, startDate, endDate } = useLocalSearchParams<{
    journalId?: string;
    articleId?: string;
    startDate?: string;
    endDate?: string;
  }>();

  // get current month and year for default filter values in ListHeader
  const currentMonth = new Date().getMonth() + 1;

  const currentYear = new Date().getFullYear();

  // check if any filter param is present
  const isParams =
    journalId !== undefined ||
    articleId !== undefined ||
    startDate !== undefined ||
    endDate !== undefined;

  const db = useDb();

  const router = useRouter();

  const { data: logs, isLoading: logsLoading } = useLiveData(
    getFileLogs({
      db,
      filters: { journalId, articleId, startDate, endDate },
    }),

    [journalId, articleId, startDate, endDate], //deps: re-run live query when filters change
  );

  const { data: ctrLogs, isLoading: ctrLogsLoading } = useLiveData(
    getCtrLogs({ db, startDate, endDate }),
    [startDate, endDate],
  );

  // Every part, not just this month's, so progress is right across a month end.
  const { data: splitParts } = useLiveData(getSplitFileParts({ db }), []);
  const splitProgress = useMemo(
    () => buildSplitProgress(splitParts ?? []),
    [splitParts],
  );

  const { data: targetData } = useLiveData(getLatestTargetHour(db));

  const filterBottomSheetModalRef = useRef<BottomSheetModal>(null);

  const bottomClearance = useTabBarClearance();

  const fileLogsGroupedByWorkedAt = useMemo<FileLogsSection[]>(() => {
    if (!logs) return [];

    const sectionFor = (
      map: Map<string, FileLogsSection>,
      workedAt: string,
    ) => {
      if (!map.has(workedAt)) {
        map.set(workedAt, {
          title: workedAt,
          totalLepPages: 0,
          data: [],
        });
      }
      return map.get(workedAt)!;
    };

    const groupedLogs = logs.reduce(
      (map: Map<string, FileLogsSection>, log: FileLogsListItemType) => {
        const section = sectionFor(map, log.workedAt);
        section.data.push(log);
        if (!log.isQcFile && !log.isMdc) section.totalLepPages += log.lepPages;
        return map;
      },
      new Map<string, FileLogsSection>(),
    );

    // CTRs have no Journal/Article ID, so a JID-AID search leaves them out.
    if (!journalId && !articleId) {
      for (const ctr of ctrLogs ?? []) {
        sectionFor(groupedLogs, ctr.workedAt).ctr = ctr;
      }
    }

    return Array.from<FileLogsSection>(groupedLogs.values()).sort((a, b) =>
      b.title.localeCompare(a.title),
    );
  }, [logs, ctrLogs, journalId, articleId]);

  useEffect(() => {
    if (!isParams) {
      const monthRange = getMonthRange(
        currentMonth.toString(),
        currentYear.toString(),
      );

      router.replace({
        pathname: "/(tabs)",
        params: {
          startDate: monthRange.start,
          endDate: monthRange.end,
        },
      });
    }
  }, [isParams, router]);

  if (!isParams) {
    return <LoadingScreen />;
  }
  return (
    <>
      <Screen>
        <FlatList
          data={fileLogsGroupedByWorkedAt}
          keyExtractor={(section) => section.title}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          renderItem={({ item: section }) => (
            <DayGroup
              section={section}
              targetLepPages={targetData[0]?.targetLepPages || 0}
              splitProgress={splitProgress}
            />
          )}
          ListHeaderComponent={
            <ListHeader
              currentMonth={currentMonth}
              currentYear={currentYear}
              bottomSheetRef={filterBottomSheetModalRef}
            />
          }
          ListEmptyComponent={
            logsLoading || ctrLogsLoading ? (
              <View className="pt-16">
                <LoadingScreen />
              </View>
            ) : (
              <Text className="pt-5 text-center font-manrope-bold text-[15px] text-muted">
                No logs to show here yet
              </Text>
            )
          }
          contentContainerClassName="gap-5 px-5 pt-4"
          contentContainerStyle={{ paddingBottom: bottomClearance }}
        />
      </Screen>
      <FilterLogsBottomSheetModal
        journalId={journalId}
        articleId={articleId}
        startDate={startDate}
        endDate={endDate}
        ref={filterBottomSheetModalRef}
      />
    </>
  );
};

export default History;
