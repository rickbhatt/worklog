import { fileLogs, targetInfo } from "@/db/models/log.schema";
import { saveJournalIds } from "@/db/mutations/journal.mutations";
import { isOldSmlLog } from "@/db/queries/fileworklog.queries";
import { pagesLeft } from "@/lib/split-file";
import { formatDateTime } from "@/lib/utils";
import { and, asc, eq, inArray, sql } from "drizzle-orm";

import * as Crypto from "expo-crypto";
import {
  Db,
  FileLogsCreateInput,
  FileLogsInsertType,
  TargetInfoCreateType,
} from "type";

/** Thrown when a log with the same Journal ID + Article ID already exists. */
export class DuplicateFileLogError extends Error {
  constructor(
    public journalId: string,
    public articleId: string,
    public workedAt: string,
  ) {
    super(
      `${journalId}-${articleId} is already logged (worked on ${
        formatDateTime(workedAt).shortDateWithYear
      })`,
    );
    this.name = "DuplicateFileLogError";
  }
}

/** Thrown when the file is already logged on another day and could be continued. */
export class ContinuationAvailableError extends DuplicateFileLogError {
  constructor(
    journalId: string,
    articleId: string,
    workedAt: string,
    public logId: string,
  ) {
    super(journalId, articleId, workedAt);
    this.name = "ContinuationAvailableError";
  }
}

/** Thrown when the pages of a split file don't fit its total. */
export class SplitFileError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SplitFileError";
  }
}

// Journal IDs are stored upper case and both IDs trimmed, so the same file
// can't slip through as "npp2" vs "NPP2" or with stray spaces.
export const normalizeJournalId = (journalId: string) =>
  journalId.trim().toUpperCase();
export const normalizeArticleId = (articleId: string) => articleId.trim();

const SML_SPLIT_MESSAGE = "Only manual files can be split over several days";

const fileKey = (journalId: string, articleId: string) =>
  `${normalizeJournalId(journalId)}-${normalizeArticleId(articleId)}`;

/** Every log of the Journal ID + Article ID pair, regardless of its type flags. Oldest first. */
const getLogsOfFile = (db: Db, journalId: string, articleId: string) =>
  db
    .select()
    .from(fileLogs)
    .where(
      and(
        sql`upper(trim(${fileLogs.journalId})) = ${normalizeJournalId(journalId)}`,
        sql`trim(${fileLogs.articleId}) = ${normalizeArticleId(articleId)}`,
      ),
    )
    .orderBy(asc(fileLogs.workedAt))
    .all();

/** Checks that this day's pages fit in what the other parts leave of the total. */
const assertPagesFit = (
  total: number,
  pages: number,
  otherParts: { lepPages: number }[],
) => {
  if (!(total > 0)) {
    throw new SplitFileError("Please enter the file's total pages");
  }
  const left = pagesLeft(total, ...otherParts.map((p) => p.lepPages));
  if (pages > left) {
    throw new SplitFileError(
      `Only ${Math.max(left, 0)} of ${total} pages are left for this day`,
    );
  }
};

/**
 * Saves a log. If the file is already logged on another day this throws
 * ContinuationAvailableError, unless `continuation` says it's meant as the next
 * part; then the earlier parts take over this log's total pages and file type.
 */
export const createFileLog = async (
  db: Db,
  logData: FileLogsCreateInput,
  { continuation = false }: { continuation?: boolean } = {},
) => {
  try {
    const journalId = normalizeJournalId(logData.journalId);
    const articleId = normalizeArticleId(logData.articleId);
    const parts = getLogsOfFile(db, journalId, articleId);

    const sameDay = parts.find((p) => p.workedAt === logData.workedAt);
    // Nothing to continue: ND files have no pages, and an SML file is
    // whole unless it was split.
    // An SML log can't be another day of a manual file either.
    const finished =
      logData.isND === 1 ||
      (logData.isSml === 1 && parts.some((p) => p.isSml !== 1)) ||
      parts.some((p) => p.isND === 1) ||
      (parts[0]?.isSml === 1 &&
        (parts[0].totalPages === null ||
          pagesLeft(parts[0].totalPages, ...parts.map((p) => p.lepPages)) <=
            0));
    const blocking = sameDay ?? (finished ? parts.at(-1) : undefined);
    if (blocking) {
      throw new DuplicateFileLogError(journalId, articleId, blocking.workedAt);
    }

    const latest = parts.at(-1);
    if (latest && !continuation) {
      throw new ContinuationAvailableError(
        journalId,
        articleId,
        latest.workedAt,
        latest.id,
      );
    }

    const isSplit = parts.length > 0 || logData.totalPages != null;
    // SML files split before this rule can still be continued.
    if (isSplit && logData.isSml === 1 && parts.length === 0) {
      throw new SplitFileError(SML_SPLIT_MESSAGE);
    }
    const totalPages = isSplit ? Number(logData.totalPages ?? 0) : null;
    if (totalPages !== null) {
      assertPagesFit(totalPages, Number(logData.lepPages), parts);
    }

    const id = Crypto.randomUUID();

    const row = db.transaction((tx) => {
      if (parts.length > 0) {
        tx.update(fileLogs)
          .set({ journalId, articleId, totalPages, isSml: logData.isSml })
          .where(
            inArray(
              fileLogs.id,
              parts.map((p) => p.id),
            ),
          )
          .run();
      }

      return tx
        .insert(fileLogs)
        .values({
          ...logData,
          journalId,
          articleId,
          totalPages,
          id,
          createdAt: new Date().toISOString(),
          updatedAt: undefined,
        })
        .returning({
          id: fileLogs.id,
          journalId: fileLogs.journalId,
          articleId: fileLogs.articleId,
          isCompensatedFile: fileLogs.isCompensatedFile,
          isQcFile: fileLogs.isQcFile,
          isMdc: fileLogs.isMdc,
        })
        .get();
    });

    await saveJournalIds(db, [row.journalId]);

    return row;
  } catch (error) {
    if (
      !(error instanceof DuplicateFileLogError) &&
      !(error instanceof SplitFileError)
    )
      console.error("[createFileLog] failed", error);
    throw error;
  }
};

export const deleteFileLogById = async (db: Db, id: string) => {
  try {
    let [row] = await db.delete(fileLogs).where(eq(fileLogs.id, id)).returning({
      id: fileLogs.id,
      journalId: fileLogs.journalId,
      articleId: fileLogs.articleId,
      isCompensatedFile: fileLogs.isCompensatedFile,
      isQcFile: fileLogs.isQcFile,
      isMdc: fileLogs.isMdc,
    });

    return row;
  } catch (error) {
    throw error;
  }
};

/**
 * Updates a log. For a split file the Journal ID, Article ID, total pages and
 * file type belong to the whole file, so they change on every part.
 */
export const updateFileLogById = async ({
  db,
  id,
  data,
}: {
  db: Db;
  id: string;
  data: Partial<Omit<FileLogsInsertType, "id" | "createdAt">>;
}) => {
  try {
    const [current] = db
      .select()
      .from(fileLogs)
      .where(eq(fileLogs.id, id))
      .all();
    if (!current) throw new Error("This log no longer exists");

    const journalId = normalizeJournalId(data.journalId ?? current.journalId);
    const articleId = normalizeArticleId(data.articleId ?? current.articleId);
    const workedAt = data.workedAt ?? current.workedAt;

    const otherParts =
      current.totalPages === null
        ? []
        : getLogsOfFile(db, current.journalId, current.articleId).filter(
            (p) => p.id !== id,
          );
    const otherPartIds = otherParts.map((p) => p.id);

    const duplicate =
      getLogsOfFile(db, journalId, articleId).find(
        (p) => p.id !== id && !otherPartIds.includes(p.id),
      ) ?? otherParts.find((p) => p.workedAt === workedAt);
    if (duplicate) {
      throw new DuplicateFileLogError(journalId, articleId, duplicate.workedAt);
    }

    const nextTotal =
      data.totalPages === undefined ? current.totalPages : data.totalPages;
    const isSplit = nextTotal !== null || otherParts.length > 0;
    // SML files split before this rule can still be edited.
    const wasSplitSml = current.isSml === 1 && current.totalPages !== null;
    if (isSplit && (data.isSml ?? current.isSml) === 1 && !wasSplitSml) {
      throw new SplitFileError(SML_SPLIT_MESSAGE);
    }
    const totalPages = isSplit ? Number(nextTotal ?? 0) : null;
    if (totalPages !== null) {
      assertPagesFit(
        totalPages,
        Number(data.lepPages ?? current.lepPages),
        otherParts,
      );
    }

    const row = db.transaction((tx) => {
      if (otherParts.length > 0) {
        tx.update(fileLogs)
          .set({
            journalId,
            articleId,
            totalPages,
            isSml: data.isSml ?? current.isSml,
          })
          .where(inArray(fileLogs.id, otherPartIds))
          .run();
      }

      return tx
        .update(fileLogs)
        .set({
          updatedAt: new Date().toISOString(),
          ...data,
          journalId,
          articleId,
          totalPages,
        })
        .where(eq(fileLogs.id, id))
        .returning({
          id: fileLogs.id,
          journalId: fileLogs.journalId,
          articleId: fileLogs.articleId,
          isCompensatedFile: fileLogs.isCompensatedFile,
          isQcFile: fileLogs.isQcFile,
          isMdc: fileLogs.isMdc,
        })
        .get();
    });

    if (row && data.journalId !== undefined) {
      await saveJournalIds(db, [row.journalId]);
    }

    return row;
  } catch (error) {
    if (
      !(error instanceof DuplicateFileLogError) &&
      !(error instanceof SplitFileError)
    )
      console.error("Could not update file log", error);
    throw error;
  }
};

/** Gives old SML logs from startDate on a new page count. Returns how many changed. */
export const updateOldSmlLogs = async (
  db: Db,
  startDate: string,
  lepPages: number,
) => {
  try {
    const rows = await db
      .update(fileLogs)
      .set({ lepPages, updatedAt: new Date().toISOString() })
      .where(isOldSmlLog(startDate))
      .returning({ id: fileLogs.id });

    return rows.length;
  } catch (error) {
    console.error("[updateOldSmlLogs] failed", error);
    throw error;
  }
};

export const createTargetInfo = async (db: Db, data: TargetInfoCreateType) => {
  try {
    const id = Crypto.randomUUID();

    const [row] = await db
      .insert(targetInfo)
      .values({
        ...data,
        id,
        createdAt: new Date().toISOString(),
        updatedAt: undefined,
      })
      .returning({
        id: targetInfo.id,
      });

    return row;
  } catch (error) {
    console.error("[createTargetInfo] failed", error);
    throw error;
  }
};

export const updateTargetInfoById = async (
  db: Db,
  id: string,
  data: TargetInfoCreateType,
) => {
  try {
    const [row] = await db
      .update(targetInfo)
      .set({ ...data, updatedAt: new Date().toISOString() })
      .where(eq(targetInfo.id, id))
      .returning({
        id: targetInfo.id,
      });
    if (!row) throw new Error("This target no longer exists");

    return row;
  } catch (error) {
    console.error("[updateTargetInfoById] failed", error);
    throw error;
  }
};

export const deleteTargetInfoById = async (db: Db, id: string) => {
  try {
    const [row] = await db
      .delete(targetInfo)
      .where(eq(targetInfo.id, id))
      .returning({
        id: targetInfo.id,
      });

    return row;
  } catch (error) {
    console.error("[deleteTargetInfoById] failed", error);
    throw error;
  }
};

const CHUNK_SIZE = 100;

/**
 * Inserts imported logs, skipping any Journal ID + Article ID pair that is
 * already in the database or appears earlier in the same import. The exception
 * is another day of a split file: same total pages, new date, pages that fit.
 * Returns how many rows were inserted and skipped.
 */
export const createBulkFileLogs = async (
  db: Db,
  data: (typeof fileLogs.$inferInsert)[],
) => {
  try {
    const existing = await db
      .select({
        journalId: fileLogs.journalId,
        articleId: fileLogs.articleId,
        workedAt: fileLogs.workedAt,
        lepPages: fileLogs.lepPages,
        totalPages: fileLogs.totalPages,
      })
      .from(fileLogs);

    type SeenFile = { total: number | null; left: number; dates: Set<string> };
    const seen = new Map<string, SeenFile>();
    const remember = (key: string, item: (typeof data)[number]) => {
      const total = item.totalPages ?? null;
      const file = seen.get(key) ?? { total, left: total ?? 0, dates: new Set() };
      file.left -= item.lepPages;
      file.dates.add(item.workedAt);
      seen.set(key, file);
    };
    const isNextPart = (file: SeenFile, item: (typeof data)[number]) =>
      file.total !== null &&
      file.total === item.totalPages &&
      !file.dates.has(item.workedAt) &&
      item.lepPages <= file.left;

    for (const row of existing) {
      remember(fileKey(row.journalId, row.articleId), { ...row, id: "", timeTaken: 0 });
    }

    const rows: (typeof fileLogs.$inferInsert)[] = [];
    let skipped = 0;

    for (const item of data) {
      const key = fileKey(item.journalId, item.articleId);
      const file = seen.get(key);
      if (file && !isNextPart(file, item)) {
        skipped++;
        continue;
      }
      remember(key, item);
      rows.push({
        ...item,
        journalId: normalizeJournalId(item.journalId),
        articleId: normalizeArticleId(item.articleId),
        id: Crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        updatedAt: undefined,
      });
    }

    if (rows.length === 0) return { inserted: 0, skipped };

    if (rows.length <= CHUNK_SIZE) {
      await db.insert(fileLogs).values(rows);
    } else {
      await db.transaction(async (tx) => {
        for (let i = 0; i < rows.length; i += CHUNK_SIZE) {
          await tx.insert(fileLogs).values(rows.slice(i, i + CHUNK_SIZE));
        }
      });
    }

    await saveJournalIds(
      db,
      rows.map((r) => r.journalId),
    );

    return { inserted: rows.length, skipped };
  } catch (error) {
    console.error("createBulkFileLogs error:", error);
    throw error;
  }
};
