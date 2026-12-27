/** Pages an SML file counts as while the target has no SML target. */
export const DEFAULT_SML_PAGES = 15;

/** LEP pages one SML file counts as: the LEP target shared over the SML
 * target, to the nearest whole page. */
export const getSmlPages = (
  target?: {
    targetLepPages?: number | string | null;
    smlTarget?: number | string | null;
  } | null,
) => {
  const pages = Number(target?.targetLepPages) / Number(target?.smlTarget);
  return Number.isFinite(pages) && pages > 0
    ? Math.max(Math.round(pages), 1)
    : DEFAULT_SML_PAGES;
};

/**
 * A file worked on over several days is saved as one log per day. The parts
 * share a Journal ID + Article ID and carry the whole file's page count in
 * totalPages; an ordinary log has totalPages = null.
 */
export interface SplitPart {
  id: string;
  journalId: string;
  articleId: string;
  lepPages: number;
  totalPages: number | null;
  workedAt: string;
}

export interface SplitProgress {
  /** 1-based position of this part, oldest first. */
  part: number;
  parts: number;
  /** Pages done up to and including this part. */
  pagesSoFar: number;
  total: number;
  /** Pages of the whole file not logged yet. */
  remaining: number;
  isLatest: boolean;
}

/** Pages left once the given parts are done. Form values may be strings. */
export const pagesLeft = (
  total: number | string | null | undefined,
  ...done: (number | string | null | undefined)[]
) => done.reduce<number>((left, n) => left - Number(n ?? 0), Number(total ?? 0));

/** Progress of every part of every split file, keyed by log id. */
export const buildSplitProgress = (
  parts: SplitPart[],
): Map<string, SplitProgress> => {
  const files = new Map<string, SplitPart[]>();
  for (const part of parts) {
    if (part.totalPages === null) continue;
    const key = `${part.journalId}-${part.articleId}`;
    files.set(key, [...(files.get(key) ?? []), part]);
  }

  const progress = new Map<string, SplitProgress>();
  for (const fileParts of files.values()) {
    fileParts.sort((a, b) => a.workedAt.localeCompare(b.workedAt));
    const total = fileParts[0].totalPages!;
    const remaining = pagesLeft(total, ...fileParts.map((p) => p.lepPages));
    let pagesSoFar = 0;
    fileParts.forEach((part, index) => {
      pagesSoFar += part.lepPages;
      progress.set(part.id, {
        part: index + 1,
        parts: fileParts.length,
        pagesSoFar,
        total,
        remaining,
        isLatest: index === fileParts.length - 1,
      });
    });
  }
  return progress;
};
