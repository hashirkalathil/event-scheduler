"use client";
import { useState } from "react";

/** Tracks which action is running, so its button can show a loader. */
export function useBusy() {
  const [busy, setBusy] = useState("");
  async function run(key: string, action: () => unknown) {
    setBusy(key);
    try {
      await action();
    } finally {
      setBusy("");
    }
  }
  return [busy, run] as const;
}
