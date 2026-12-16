// Adds sample data to the local emulator only.
// Local test password for the sample accounts: emulator-only-123
import { initializeTestEnvironment } from "@firebase/rules-unit-testing";
import { doc, setDoc } from "firebase/firestore";

const env = await initializeTestEnvironment({ projectId: "demo-event-scheduler", firestore: { host: "127.0.0.1", port: 8080 } });
await env.withSecurityRulesDisabled(async (ctx) => {
  const db = ctx.firestore();
  await setDoc(doc(db, "diaries/sample"), { name: "Sample Leader", timezone: "Asia/Kolkata", disabled: false });
  await setDoc(doc(db, "diaries/sample/members/admin@example.com"), { email: "admin@example.com", role: "admin", reminders: false });
  await setDoc(doc(db, "superAdmins/super@example.com"), {});
});
await env.cleanup();
console.log("Seeded: admin@example.com (diary admin), super@example.com (super admin)");
