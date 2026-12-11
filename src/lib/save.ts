import { increment, runTransaction, type DocumentReference } from "firebase/firestore";
import { db } from "./firebase";

export class Conflict extends Error {}

/** Saves only if nobody else saved since `version` was read. */
export async function saveIfUnchanged(ref: DocumentReference, version: number, data: Record<string, unknown>) {
  await runTransaction(db, async (tx) => {
    const current = await tx.get(ref);
    if (!current.exists() || current.data().version !== version) throw new Conflict();
    tx.update(ref, { ...data, version: increment(1) });
  });
}

/** Adds https:// to bare links and rejects anything that is not a web address. */
export function webLink(value: string) {
  if (!value) return "";
  const url = /^[a-z][a-z\d+.-]*:/i.test(value) ? value : `https://${value}`;
  return /^https?:\/\//i.test(url) ? url : "";
}
