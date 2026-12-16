"use client";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import { auth, db } from "./firebase";
import { legKey, legs, travelText, type Travel } from "./travel";
import { useItems } from "./use-diary";

// One attempt per pair each page load, so a failure is not requested again and again.
const tried = new Map<string, Promise<Travel | undefined>>();

async function calculate(diary: string, key: string, from: string, to: string): Promise<Travel | undefined> {
  const ref = doc(db, "diaries", diary, "travel", key);
  // The list may still be loading, so ask for this one pair before spending a routing request.
  const saved = await getDoc(ref);
  if (saved.exists()) return saved.data() as Travel;
  const res = await fetch("/api/travel", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${await auth.currentUser?.getIdToken()}` },
    body: JSON.stringify({ diary, from, to }),
  });
  if (!res.ok) return;
  const { save, ...travel } = (await res.json()) as Travel & { save: boolean };
  if (save) await setDoc(ref, travel);
  return travel;
}

/** "12 km · 25 min from …" for each programme id. Saved values are reused; editors fill in missing ones. */
export function useTravel(diary: string, list: { id: string; title: string; mapUrl: string }[], enabled: boolean, canEdit: boolean) {
  const { items: saved } = useItems<Travel>(diary, "travel", enabled);
  const [found, setFound] = useState<Record<string, Travel>>({});
  const [keys, setKeys] = useState<Record<string, string>>({});
  const pairs = legs(list);
  const wanted = JSON.stringify(pairs.map((p) => [p.from, p.to]));

  useEffect(() => {
    let live = true;
    for (const [from, to] of JSON.parse(wanted) as [string, string][]) {
      legKey(from, to).then(async (key) => {
        if (!live) return;
        const pair = `${from}\n${to}`;
        setKeys((k) => ({ ...k, [pair]: key }));
        if (!canEdit || !saved || saved.some((s) => s.id === key)) return;
        const id = `${diary}/${key}`;
        const job = tried.get(id) ?? calculate(diary, key, from, to).catch(() => undefined);
        tried.set(id, job);
        const travel = await job;
        if (travel && live) setFound((f) => ({ ...f, [key]: travel }));
      }).catch(() => {});
    }
    return () => { live = false; };
  }, [diary, wanted, saved, canEdit]);

  const text: Record<string, string> = {};
  for (const p of pairs) {
    const key = keys[`${p.from}\n${p.to}`];
    const travel = saved?.find((s) => s.id === key) ?? found[key];
    if (travel) text[p.id] = `${travelText(travel)} from ${p.fromTitle}`;
  }
  return text;
}
