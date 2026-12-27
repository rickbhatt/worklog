import { DEFAULT_SML_PAGES } from "@/lib/split-file";
import { getPreviousMonthRange } from "@/lib/utils";
import { and, asc, count, desc, eq, gte, isNotNull, isNull, lte } from "drizzle-orm";
import type { Db } from "type";

import { fileLogs, targetInfo } from "../schema";
import { fileCountSum } from "./file-count";
import { countedLepPagesSum } from "./lep-pages";

interface FileLogsWithFilers {
  db: Db;
  filters: {
    journalId?: string | undefined;
    articleId?: string | undefined;
    startDate?: string | undefined;
    endDate?: string | undefined;
  };
  sortOrder?: "asc" | "desc";
}

export const getFileLogs = ({
  db,
  filters,
  sortOrder = "desc",
}: FileLogsWithFilers) => {
  const conditions = [];

  const { startDate, endDate } = filters;

  if (startDate && endDate) {
    conditions.push(
      gte(fileLogs.workedAt, startDate),
      lte(fileLogs.workedAt, endDate),
    );
  }

  if (filters.journalId) {
    conditions.push(eq(fileLogs.journalId, filters.journalId.toUpperCase()));
  }

  if (filters.articleId) {
    conditions.push(eq(fileLogs.articleId, filters.articleId));
  }

  let data = db
    .select()
    .from(fileLogs)
    .where(and(...conditions))
    .orderBy(
      sortOrder === "asc" ? asc(fileLogs.workedAt) : desc(fileLogs.workedAt),
    );

  return data;
};

export const getPreviousMonthSummary = ({
  db,
  month,
}: {
  db: Db;
  month: string;
}) => {
  const currentYear = new Date().getFullYear();
  const { start, end } = getPreviousMonthRange(month, currentYear.toString());

  return db
    .select({
      totalLogs: fileCountSum,

      totalLepPages: countedLepPagesSum,
    })
    .from(fileLogs)
    .where(and(gte(fileLogs.workedAt, start), lte(fileLogs.workedAt, end)));
};

export const getFileLogById = async (db: Db, id: string) => {
  let [row] = await db.select().from(fileLogs).where(eq(fileLogs.id, id));

  return row;
};

/** Every part of every split file, whatever month it's in. */
export const getSplitFileParts = ({ db }: { db: Db }) =>
  db
    .select({
      id: fileLogs.id,
      journalId: fileLogs.journalId,
      articleId: fileLogs.articleId,
      lepPages: fileLogs.lepPages,
      totalPages: fileLogs.totalPages,
      workedAt: fileLogs.workedAt,
    })
    .from(fileLogs)
    .where(isNotNull(fileLogs.totalPages));

/** The parts of one split file, oldest first. Empty for an ordinary log. */
export const getPartsOfLog = async (
  db: Db,
  log: Pick<
    typeof fileLogs.$inferSelect,
    "journalId" | "articleId" | "totalPages"
  >,
) => {
  if (log.totalPages === null) return [];
  return db
    .select()
    .from(fileLogs)
    .where(
      and(
        eq(fileLogs.journalId, log.journalId),
        eq(fileLogs.articleId, log.articleId),
      ),
    )
    .orderBy(asc(fileLogs.workedAt));
};

/**
 * SML logs from startDate on that still count as the old fixed page count. ND
 * files (0 pages) and split files (each day's own pages) are left out.
 */
export const isOldSmlLog = (startDate: string) =>
  and(
    eq(fileLogs.isSml, 1),
    eq(fileLogs.isND, 0),
    isNull(fileLogs.totalPages),
    eq(fileLogs.lepPages, DEFAULT_SML_PAGES),
    gte(fileLogs.workedAt, startDate),
  );

export const countOldSmlLogs = (db: Db, startDate: string) =>
  db.select({ total: count() }).from(fileLogs).where(isOldSmlLog(startDate));

export const getAllTargetHour = (db: Db) => {
  const latestRow = db
    .select()
    .from(targetInfo)
    .orderBy(desc(targetInfo.createdAt));

  return latestRow;
};

export const getLatestTargetHour = (db: Db) => {
  const row = db
    .select()
    .from(targetInfo)
    .orderBy(desc(targetInfo.createdAt))
    .limit(1);

  return row;
};

export const checkTargetInfoExists = async (db: Db) => {
  const row = await db
    .select()
    .from(targetInfo)
    .orderBy(desc(targetInfo.createdAt))
    .limit(1);

  return !!row[0];
};

export const checkHasUserData = (db: Db): boolean => {
  const row = db.select().from(fileLogs).limit(1).get();
  return row !== undefined;
};
