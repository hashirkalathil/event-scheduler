import { collectionGroup, doc, getDoc, getDocs, query, where } from "firebase/firestore";
import { db } from "./firebase";

export type Role = "admin" | "editor" | "viewer";
export type Diary = { id: string; name: string; role: Role };

export async function loadAccess(email: string) {
  const id = email.toLowerCase();
  const [memberships, isSuper] = await Promise.all([
    getDocs(query(collectionGroup(db, "members"), where("email", "==", id))),
    // Offline, an uncached lookup fails; treat that as not a super admin.
    getDoc(doc(db, "superAdmins", id)).then((d) => d.exists(), () => false),
  ]);
  const found = await Promise.all(
    memberships.docs.map(async (m) => {
      const diary = await getDoc(m.ref.parent.parent!);
      if (!diary.exists() || diary.data().disabled) return null;
      return { id: diary.id, name: diary.data().ownerTitle || diary.data().name, role: m.data().role } as Diary;
    }),
  );
  return { diaries: found.filter((d) => d !== null), isSuper };
}
