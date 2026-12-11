"use client";
import { collection, doc, onSnapshot } from "firebase/firestore";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { db } from "./firebase";
import { useAccess } from "./use-access";
import { useOnline } from "./use-online";

// Last seen data, shown at once when returning to a page while the live copy reconnects.
const seen = new Map<string, unknown>();

/** The diary in the URL. Redirects people who are not members (or lack write access, if required). */
export function useDiary({ writersOnly = false } = {}) {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { access, failed } = useAccess();
  const found = access?.diaries.find((d) => d.id === id);
  const diary = writersOnly && found?.role === "viewer" ? undefined : found;
  const refused = Boolean(access) && !diary;
  const [zone, setZone] = useState(() => seen.get(id) as string | undefined);
  const online = useOnline();

  useEffect(() => {
    if (refused) router.replace("/start");
  }, [refused, router]);
  const allowed = Boolean(diary);
  useEffect(() => {
    if (!allowed) return;
    return onSnapshot(doc(db, "diaries", id), (d) => {
      const next: string = d.data()?.timezone ?? "Asia/Kolkata";
      seen.set(id, next);
      setZone(next);
    });
  }, [allowed, id]);

  return { id, diary, zone, failed, isSuper: Boolean(access?.isSuper), canEdit: online && Boolean(diary) && diary?.role !== "viewer" };
}

/** Live list of one of the diary's collections. */
export function useItems<T>(diaryId: string, name: string, enabled: boolean) {
  const key = `${diaryId}/${name}`;
  const [items, setItems] = useState(() => seen.get(key) as (T & { id: string })[] | undefined);
  const [error, setError] = useState(false);
  useEffect(() => {
    if (!enabled) return;
    return onSnapshot(
      collection(db, "diaries", diaryId, name),
      (snap) => {
        const next = snap.docs.map((d) => ({ ...(d.data() as T), id: d.id }));
        seen.set(key, next);
        setItems(next);
      },
      () => setError(true),
    );
  }, [diaryId, name, key, enabled]);
  return { items, error };
}
