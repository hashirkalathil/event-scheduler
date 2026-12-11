"use client";
import { doc, serverTimestamp, writeBatch } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Loader, Notice } from "@/components/ui";
import { auth, db } from "@/lib/firebase";
import { useAccess } from "@/lib/use-access";

/** Opening the app goes straight to your schedule. */
export default function Home() {
  const router = useRouter();
  const { email, access, failed } = useAccess();
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!access) return;
    const own = access.diaries.find((d) => d.role === "admin") ?? access.diaries[0];
    if (own) return router.replace(`/diaries/${own.id}`);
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
