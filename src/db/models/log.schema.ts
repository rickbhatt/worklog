import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const fileLogs = sqliteTable(
  "file_logs",
  {
    id: text("id").primaryKey(),

    journalId: text("journal_id").notNull(),

    articleId: text("article_id").notNull(),

    isSml: integer("is_sml").notNull().default(0), // 0 for false and 1 for true

    isND: integer("is_nd").notNull().default(0),

    isOT: integer("is_ot").notNull().default(0),

    isCompensatedFile: integer("is_compensated_file").notNull().default(0),

    isQcFile: integer("is_qc_file").notNull().default(0),

    isMdc: integer("is_mdc").notNull().default(0), // mandatory checks

    timeTaken: integer("time_taken").notNull(), // time in minutes

    lepPages: integer("lep_pages").notNull(),

    // Only set when a file is split over several days: pages in the whole file,
    // the same on every part. lepPages is then just that day's share.
    totalPages: integer("total_pages"),

    workedAt: text("worked_at").notNull(), // when the work actually happened

    remarks: text("remarks"),

    createdAt: text("created_at").notNull().default("CURRENT_TIMESTAMP"),

    updatedAt: text("updated_at").notNull().default("CURRENT_TIMESTAMP"),
  },
  (t) => ({
    workedAtIdx: index("file_logs_worked_at_idx").on(t.workedAt),
  }),
);

export const targetInfo = sqliteTable("target_info", {
  id: text("id").primaryKey(),

  targetLepPages: integer("target_lep_pages"),

  // SML files per day that make up the LEP target. Null on older targets.
  smlTarget: integer("sml_target"),

  pagesPerHour: integer("pages_per_hour"),

  createdAt: text("created_at").notNull().default("CURRENT_TIMESTAMP"),

  updatedAt: text("updated_at").notNull().default("CURRENT_TIMESTAMP"),
});
