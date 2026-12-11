import { signOut } from "firebase/auth";
import { clearIndexedDbPersistence, terminate } from "firebase/firestore";
import { auth, db } from "./firebase";

/** Removes saved diary data, then reloads to drop everything kept in memory. */
export async function logOut() {
  await signOut(auth);
  // Clearing fails if the app is open in another tab; sign-out still happens.
  await terminate(db).then(() => clearIndexedDbPersistence(db)).catch(() => {});
  window.location.replace("/login");
}
