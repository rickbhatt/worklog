import { useSyncExternalStore } from "react";

export type SnackbarType = "success" | "error" | "info";

export type SnackbarData = { id: number; type: SnackbarType; message: string };

let current: SnackbarData | null = null;
let nextId = 1;
const listeners = new Set<() => void>();

const set = (next: SnackbarData | null) => {
  current = next;
  listeners.forEach((listener) => listener());
};

const show = (type: SnackbarType) => (message: string) =>
  set({ id: nextId++, type, message });

/** Shows a message at the bottom of the screen, replacing the one that's up. */
export const snackbar = {
  success: show("success"),
  error: show("error"),
  info: show("info"),
};

/** Hides the snackbar, unless a newer one has replaced it. */
export const hideSnackbar = (id: number) => {
  if (current?.id === id) set(null);
};

export const useSnackbar = () =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => current,
  );
