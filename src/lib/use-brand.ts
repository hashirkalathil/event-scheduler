"use client";
import { doc, onSnapshot } from "firebase/firestore";
import { useEffect, useState } from "react";
import { loadAccess } from "./diaries";
import { db } from "./firebase";
import { pickDiary } from "./logo";
import { useUser } from "./use-user";

export type Brand = { name: string; logo?: string };

// Last seen branding, so it shows at once when moving between pages.
const seen = new Map<string, Brand>();

/** The schedule owner's name and logo, kept live. */
export function useBrand(diaryId?: string) {
  const [brand, setBrand] = useState(() => (diaryId ? seen.get(diaryId) : undefined));
  useEffect(() => {
    if (!diaryId) return;
    return onSnapshot(
      doc(db, "diaries", diaryId),
      (d) => {
        const data = d.data();
        if (!data) return;
        const next = { name: data.ownerTitle || data.name, logo: data.logo };
        seen.set(diaryId, next);
        setBrand(next);
      },
      () => {},
    );
  }, [diaryId]);
  return diaryId ? (brand ?? seen.get(diaryId)) : undefined;
}

let homeDiary: { email: string; id?: string } | undefined;

/** Branding of the signed-in person's default schedule, for public pages. Never redirects. */
export function useHomeBrand() {
  const user = useUser();
  const email = user?.emailVerified ? user.email!.toLowerCase() : "";
  const [found, setFound] = useState(homeDiary);
  useEffect(() => {
    if (!email || homeDiary?.email === email) return;
    loadAccess(email).then(
      ({ diaries }) => setFound((homeDiary = { email, id: pickDiary(diaries)?.id })),
      () => {},
    );
  }, [email]);
  return useBrand(email && found?.email === email ? found.id : undefined);
}
