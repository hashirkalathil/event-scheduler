import { readFileSync } from "node:fs";
import { after, before, test } from "node:test";
import { assertFails, assertSucceeds, initializeTestEnvironment } from "@firebase/rules-unit-testing";
import { collectionGroup, deleteDoc, deleteField, doc, getDoc, getDocs, query, setDoc, updateDoc, where, writeBatch } from "firebase/firestore";

let env;
const as = (email, verified = true) =>
  env.authenticatedContext(email.split("@")[0] + verified, { email, email_verified: verified }).firestore();
const member = (email, role) => ({ email, role, reminders: false });

before(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-event-scheduler",
    firestore: { rules: readFileSync("firestore.rules", "utf8") },
  });
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    const put = (path, data) => setDoc(doc(db, path), data);
    await put("superAdmins/super@example.com", {});
    for (const [id, disabled] of [["a", false], ["b", false], ["off", true]])
      await put(`diaries/${id}`, { name: id, disabled });
    for (const role of ["admin", "editor", "viewer"])
      await put(`diaries/a/members/${role}@example.com`, member(`${role}@example.com`, role));
    await put("diaries/off/members/admin@example.com", member("admin@example.com", "admin"));
    for (const c of ["events", "notes"]) await put(`diaries/a/${c}/1`, { title: "x" });
    await put("diaries/b/events/1", { title: "x" });
  });
});
after(() => env.cleanup());

test("members cannot read another diary", async () => {
  await assertFails(getDoc(doc(as("admin@example.com"), "diaries/b/events/1")));
});
test("super admin cannot read diary content", async () => {
  await assertFails(getDoc(doc(as("super@example.com"), "diaries/a/events/1")));
});
test("unverified email gets nothing", async () => {
  await assertFails(getDoc(doc(as("editor@example.com", false), "diaries/a/events/1")));
});
test("viewer reads events but cannot write or see notes", async () => {
  const db = as("viewer@example.com");
  await assertSucceeds(getDoc(doc(db, "diaries/a/events/1")));
  await assertFails(setDoc(doc(db, "diaries/a/events/2"), { title: "y" }));
  await assertFails(getDoc(doc(db, "diaries/a/notes/1")));
});
test("editor writes content but cannot manage members", async () => {
  const db = as("editor@example.com");
  await assertSucceeds(setDoc(doc(db, "diaries/a/events/2"), { title: "y" }));
  await assertFails(setDoc(doc(db, "diaries/a/members/x@example.com"), member("x@example.com", "editor")));
  await assertFails(updateDoc(doc(db, "diaries/a/members/editor@example.com"), { role: "admin" }));
  await assertSucceeds(updateDoc(doc(db, "diaries/a/members/editor@example.com"), { reminders: true }));
});
test("admin manages others but not themselves", async () => {
  const db = as("admin@example.com");
  await assertSucceeds(setDoc(doc(db, "diaries/a/members/new@example.com"), member("new@example.com", "viewer")));
  await assertSucceeds(deleteDoc(doc(db, "diaries/a/members/new@example.com")));
  await assertFails(deleteDoc(doc(db, "diaries/a/members/admin@example.com")));
  await assertFails(updateDoc(doc(db, "diaries/a/members/admin@example.com"), { role: "viewer" }));
});
test("disabled diary is closed", async () => {
  await assertFails(getDoc(doc(as("admin@example.com"), "diaries/off/events/1")));
});
test("user can find own memberships only", async () => {
  const db = as("viewer@example.com");
  await assertSucceeds(getDocs(query(collectionGroup(db, "members"), where("email", "==", "viewer@example.com"))));
  await assertFails(getDocs(collectionGroup(db, "members")));
});
test("only super admin creates diaries", async () => {
  await assertSucceeds(setDoc(doc(as("super@example.com"), "diaries/new"), { name: "n", disabled: false }));
  await assertFails(setDoc(doc(as("admin@example.com"), "diaries/new2"), { name: "n", disabled: false }));
});
test("super admin creates a diary with its first admin in one write", async () => {
  const db = as("super@example.com");
  const batch = writeBatch(db);
  batch.set(doc(db, "diaries/batch"), { name: "n", disabled: false });
  batch.set(doc(db, "diaries/batch/members/first@example.com"), member("first@example.com", "admin"));
  await assertSucceeds(batch.commit());
});
test("admin can move a member to a new email", async () => {
  const db = as("admin@example.com");
  const batch = writeBatch(db);
  batch.set(doc(db, "diaries/a/members/moved@example.com"), member("moved@example.com", "viewer"));
  batch.delete(doc(db, "diaries/a/members/viewer@example.com"));
  await assertSucceeds(batch.commit());
});

const logo = "data:image/webp;base64,UklGRg==";
test("admin can set and remove the schedule logo", async () => {
  const db = as("admin@example.com");
  await assertSucceeds(updateDoc(doc(db, "diaries/a"), { logo }));
  await assertSucceeds(updateDoc(doc(db, "diaries/a"), { logo: deleteField() }));
});
test("editor cannot set the schedule logo", async () => {
  await assertFails(updateDoc(doc(as("editor@example.com"), "diaries/a"), { logo }));
});
test("admin cannot rename or disable through the logo rule", async () => {
  const db = as("admin@example.com");
  await assertFails(updateDoc(doc(db, "diaries/a"), { name: "x" }));
  await assertFails(updateDoc(doc(db, "diaries/a"), { logo, disabled: true }));
});
test("logo must be a small image data URL", async () => {
  const db = as("admin@example.com");
  await assertFails(updateDoc(doc(db, "diaries/a"), { logo: "https://example.com/x.png" }));
  await assertFails(updateDoc(doc(db, "diaries/a"), { logo: "data:image/svg+xml;base64,PHN2Zz4=" }));
  await assertFails(updateDoc(doc(db, "diaries/a"), { logo: "data:image/png;base64," + "A".repeat(200000) }));
});
test("a new account can save only its own sign-up logo", async () => {
  const mine = env.authenticatedContext("newuser", { email: "new@example.com", email_verified: false }).firestore();
  await assertSucceeds(setDoc(doc(mine, "users/newuser"), { logo }));
  await assertSucceeds(getDoc(doc(mine, "users/newuser")));
  await assertFails(setDoc(doc(mine, "users/someone"), { logo }));
  await assertFails(setDoc(doc(mine, "users/newuser"), { logo, role: "admin" }));
  await assertSucceeds(deleteDoc(doc(mine, "users/newuser")));
});
