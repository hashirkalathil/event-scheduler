"use client";
import { useEffect, useState } from "react";
import { auth } from "./firebase";
import { legs, travelText, type Travel } from "./travel";

const pairKey = (from: string, to: string) => `${from}\n${to}`;

/** "12 km · 25 min from …" for each programme id. Calculated fresh whenever the from→to pairs change; nothing is saved. */
export function useTravel(diary: string, list: { id: string; title: string; mapUrl: string }[], enabled: boolean) {
  const [found, setFound] = useState<Record<string, Travel>>({});
  const pairs = legs(list);
  const wanted = JSON.stringify(pairs.map((p) => [p.from, p.to]));

  useEffect(() => {
    if (!enabled) return;
    let live = true;
    const keys = (JSON.parse(wanted) as [string, string][]).map(([f, t]) => pairKey(f, t));
    // Pairs that left the list are forgotten, so they are calculated again if they come back.
    setFound((f) => Object.fromEntries(Object.entries(f).filter(([k]) => keys.includes(k))));
    for (const [from, to] of JSON.parse(wanted) as [string, string][]) {
      (async () => {
        const res = await fetch("/api/travel", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${await auth.currentUser?.getIdToken()}` },
          body: JSON.stringify({ diary, from, to }),
        });
        if (!res.ok || !live) return;
        const travel = (await res.json()) as Travel;
        if (live) setFound((f) => ({ ...f, [pairKey(from, to)]: travel }));
      })().catch(() => {});
    }
    return () => { live = false; };
  }, [diary, wanted, enabled]);

  const text: Record<string, string> = {};
  for (const p of pairs) {
    const travel = found[pairKey(p.from, p.to)];
    if (travel) text[p.id] = `${travelText(travel)} from ${p.fromTitle}`;
  }
  return text;
}
