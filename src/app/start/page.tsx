"use client";
import { deleteDoc, doc, getDoc, serverTimestamp, updateDoc, writeBatch } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Loader, Notice } from "@/components/ui";
import { auth, db } from "@/lib/firebase";
import { pickDiary } from "@/lib/logo";
import { useAccess } from "@/lib/use-access";

async function copyLogo(diaryId: string) {
  try {
    const diary = doc(db, "diaries", diaryId);
    const profile = doc(db, "users", auth.currentUser!.uid);
    const [schedule, saved] = await Promise.all([getDoc(diary), getDoc(profile)]);
    const logo = saved.data()?.logo;
    if (!logo) return;
    if (!schedule.data()?.logo) await updateDoc(diary, { logo });
    // Used once, so removing the logo later does not bring it back.
    await deleteDoc(profile);
  } catch {
    // Branding is optional; never stop the schedule from opening.
  }
}

/** Opening the app goes straight to your schedule. */
export default function Home() {
  const router = useRouter();
  const { email, access, failed } = useAccess();
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!access) return;
    const own = pickDiary(access.diaries);
    if (own) {
      const open = () => router.replace(`/diaries/${own.id}`);
      if (own.role !== "admin") return open();
      // The logo chosen at sign-up goes onto the schedule the first time its admin arrives.
      copyLogo(own.id).finally(open);
      return;
    }
    // Only a super admin gets here without a schedule (others see "No access"), so set one up.
    const diary = doc(db, "diaries", auth.currentUser!.uid);
    const batch = writeBatch(db);
    batch.set(diary, { name: auth.currentUser!.displayName || "My Schedule", timezone: "Asia/Kolkata", disabled: false, createdAt: serverTimestamp() });
    batch.set(doc(diary, "members", email), { email, role: "admin", reminders: false });
    // A full load, so the new schedule is read fresh.
    batch.commit().then(() => window.location.replace(`/diaries/${diary.id}`), () => setError(true));
  }, [access, email, router]);

  if (failed || error) return <Notice>Could not load your schedule. Check your connection and reload. {failed && `(${failed})`}</Notice>;
  return <Loader />;
}
