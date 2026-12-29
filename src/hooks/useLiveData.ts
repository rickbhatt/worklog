import { useLiveQuery } from "drizzle-orm/expo-sqlite";
import { useState } from "react";

type LiveQuery = Parameters<typeof useLiveQuery>[0];

/**
 * useLiveQuery plus `isLoading`. On its own, useLiveQuery returns [] until the
 * first result arrives, and the previous rows after its deps change, so
 * "loading" can't be told apart from "empty". `isLoading` is true until the
 * query for the current deps has returned (or failed).
 */
export const useLiveData = <T extends LiveQuery>(
  query: T,
  deps: (string | number | undefined)[] = [],
) => {
  const result = useLiveQuery(query, deps);
  const { updatedAt, error } = result;

  // The deps being waited on, and the last result from before they changed.
  const key = JSON.stringify(deps);
  const [pending, setPending] = useState({ key, since: updatedAt });
  if (pending.key !== key) setPending({ key, since: updatedAt });

  const isLoading =
    !error && (pending.key !== key || updatedAt === pending.since);

  return { ...result, isLoading };
};
