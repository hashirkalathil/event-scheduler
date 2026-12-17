import { arrayUnion, collection, deleteDoc, doc, increment, runTransaction, setDoc, updateDoc, writeBatch } from "firebase/firestore";
import { addDays, daysBetween } from "./dates";
import { db } from "./firebase";
import { Conflict } from "./save";
import { overlaps } from "./overlap";
import { occursOn, type Repeat } from "./repeat";

export type Priority = "high" | "medium" | "low";
export type EventData = {
  /** `endTime` is "" (or missing on older programmes) when there is no end time. */
  date: string; time: string; endTime?: string; title: string; priority: Priority;
  contact: string; phone: string; mapUrl: string; repeat: Repeat; until: string;
  /** Last day of a multi-day programme ("" or missing otherwise). Such a programme has no time. */
  endDate?: string;
  /** Set on a sub-programme: the id of the multi-day programme it belongs to. */
  parentId?: string;
};
export type EventDoc = EventData & { id: string; version: number; skip?: string[]; seriesId?: string };
export type Scope = "one" | "all";

export { Conflict };

export const eventsOn = (events: EventDoc[], day: string) =>
  events.filter((e) => occursOn(e, day)).sort((a, b) => a.time.localeCompare(b.time));

/** Programmes on the draft's date that overlap it, leaving out the one being edited. */
export const clashesFor = (draft: Pick<EventData, "date" | "time" | "endTime">, events: EventDoc[], editingId?: string) =>
  draft.date && draft.time ? eventsOn(events, draft.date).filter((e) => e.id !== editingId && !e.endDate && overlaps(e, draft)) : [];

const events = (diary: string) => collection(db, "diaries", diary, "events");

export const createEvent = (diary: string, data: EventData) => setDoc(doc(events(diary)), { ...data, version: 1 });

/** `day` is the occurrence being edited. Fails if someone else saved first. */
export async function updateEvent(diary: string, event: EventDoc, day: string, data: EventData, scope: Scope) {
  const ref = doc(events(diary), event.id);
  await runTransaction(db, async (tx) => {
    const current = await tx.get(ref);
    if (!current.exists() || current.data().version !== event.version) throw new Conflict();
    if (event.repeat !== "none" && scope === "one") {
      // Take this day out of the series and save it as its own entry.
      tx.update(ref, { skip: arrayUnion(day), version: increment(1) });
      tx.set(doc(events(diary)), { ...data, repeat: "none", until: "", seriesId: event.id, version: 1 });
      return;
    }
    // Changing the date of "all" moves the whole series by the same number of days.
    const moved = daysBetween(day, data.date);
    const date = data.repeat === "none" ? data.date : addDays(event.date, moved);
    tx.update(ref, { ...data, date, skip: moved ? [] : (event.skip ?? []), version: increment(1) });
  });
}

export async function deleteEvent(diary: string, all: EventDoc[], event: EventDoc, day: string, scope: Scope) {
  const ref = doc(events(diary), event.id);
  if (event.endDate) {
    // "all" also removes the sub-programmes.
    const batch = writeBatch(db);
    batch.delete(ref);
    if (scope === "all") for (const e of all) if (e.parentId === event.id) batch.delete(doc(events(diary), e.id));
    return batch.commit();
  }
  if (event.repeat === "none") return deleteDoc(ref);
  if (scope === "one") return updateDoc(ref, { skip: arrayUnion(day), version: increment(1) });
  const batch = writeBatch(db);
  batch.delete(ref);
  for (const e of all) if (e.seriesId === event.id) batch.delete(doc(events(diary), e.id));
  await batch.commit();
}
