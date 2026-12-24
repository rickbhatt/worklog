import { sql } from "drizzle-orm";

/**
 * 1 for a log that counts as a file, 0 for one that doesn't. An ordinary log
 * always counts. A file split over several days counts once, on its last part,
 * and only when its parts add up to the whole file.
 *
 * Column names are written out because drizzle drops the table name in
 * single-table selects, which would make the outer columns resolve to `p`.
 */
const countsAsFile = sql.raw(`(
  file_logs.total_pages is null
  or (
    not exists (
      select 1 from file_logs p
      where p.journal_id = file_logs.journal_id
        and p.article_id = file_logs.article_id
        and p.worked_at > file_logs.worked_at
    )
    and (
      select sum(p.lep_pages) from file_logs p
      where p.journal_id = file_logs.journal_id
        and p.article_id = file_logs.article_id
    ) >= file_logs.total_pages
  )
)`);

export const fileCountSum = sql<number>`coalesce(sum(case when ${countsAsFile} then 1 else 0 end), 0)`;

export const smlFileCountSum = sql<number>`coalesce(sum(case when file_logs.is_sml = 1 and ${countsAsFile} then 1 else 0 end), 0)`;

export const manualFileCountSum = sql<number>`coalesce(sum(case when file_logs.is_sml = 0 and ${countsAsFile} then 1 else 0 end), 0)`;
