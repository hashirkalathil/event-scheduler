"use client";
import { onAuthStateChanged } from "firebase/auth";
import { useSyncExternalStore } from "react";
import { auth } from "./firebase";

// Always read the live value: Next keeps visited pages in memory, so copied state goes stale.
let ready = false;
const subscribe = (changed: () => void) =>
  onAuthStateChanged(auth, () => {
    ready = true;
    changed();
  });

/** undefined while loading, null when signed out. */
export function useUser() {
  return useSyncExternalStore(subscribe, () => (ready ? auth.currentUser : undefined), () => undefined);
}
