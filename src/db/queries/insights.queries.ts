import { fileLogs } from "@/db/schema";
import { getMonthRange } from "@/lib/utils";
import { and, count, gte, lte, sql } from "drizzle-orm";
import { Db } from "type";

import {
  fileCountSum,
  manualFileCountSum,
  smlFileCountSum,
} from "./file-count";
import { countedLepPagesSum } from "./lep-pages";

export const getInsightsQuery = ({ db, month }: { db: Db; month: string }) => {
  const currentYear = new Date().getFullYear();

  const { start, end } = getMonthRange(month, currentYear.toString());

  return db
    .select({
      // every log, so a month with only unfinished split files isn't "empty"
      entryCount: count(),

      totalLogs: fileCountSum,

      totalLepPages: countedLepPagesSum,

      smlCount: smlFileCountSum,

      manualCount: manualFileCountSum,
    })
    .from(fileLogs)
    .where(and(gte(fileLogs.workedAt, start), lte(fileLogs.workedAt, end)));
};

export const getMonthlyTotalLepPagesQuery = ({ db }: { db: Db }) => {
  const currentYear = new Date().getFullYear().toString();

  return db
    .select({
      month: sql<string>`cast(strftime('%m', ${fileLogs.workedAt}) as integer)`,
      totalLepPages: countedLepPagesSum,
    })
    .from(fileLogs)
    .where(sql`strftime('%Y', ${fileLogs.workedAt}) = ${currentYear}`)
    .groupBy(sql`strftime('%m', ${fileLogs.workedAt})`);
};

export const getAttendanceDatesQuery = ({
  db,
  month,
  targetLEP,
}: {
  db: Db;
  month: string;
  targetLEP: number;
}) => {
  const currentYear = new Date().getFullYear();
  const { start, end } = getMonthRange(month, currentYear.toString());

  const halfTargetPages = Math.ceil(targetLEP / 2);

  const minFullTarget = targetLEP - 5;

  // note: overrides are intentionally NOT joined in here — drizzle's
  // useLiveQuery only re-subscribes to change events for this query's FROM
  // table (fileLogs), so a joined attendanceOverrides table would silently
  // never trigger a refetch when an override is written. Overrides are
  // fetched separately (getAttendanceOverridesForMonth) and merged client-side.
  return db
    .select({
      date: sql<number>`cast(strftime('%d', ${fileLogs.workedAt}) as integer)`,
      totalLepPages: countedLepPagesSum,
      type: sql<"full" | "half" | "absent">`
          case
            when ${countedLepPagesSum} >= ${minFullTarget} then 'full'
            when ${countedLepPagesSum} between ${halfTargetPages} and ${minFullTarget - 1} then 'half'
            else 'absent'
          end
      `,
    })
    .from(fileLogs)
    .where(and(gte(fileLogs.workedAt, start), lte(fileLogs.workedAt, end)))
    .groupBy(sql`strftime('%d', ${fileLogs.workedAt})`);
};
