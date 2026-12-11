"use client";
import { collection, deleteField, doc, onSnapshot, serverTimestamp, updateDoc, writeBatch } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu } from "@/components/menu";
import { Card, Page, Select, Sheet } from "@/components/page";
import { LogoField } from "@/components/logo-field";
import { Button, Field, Loader, Notice } from "@/components/ui";
import { db } from "@/lib/firebase";
import { useAccess } from "@/lib/use-access";
import { useBusy } from "@/lib/use-busy";
import { useOnline } from "@/lib/use-online";

type Row = { id: string; name: string; ownerTitle?: string; timezone?: string; logo?: string; disabled: boolean };
const zones = [...new Set(["Asia/Kolkata", ...Intl.supportedValuesOf("timeZone")])];

/** Older schedules kept the person in ownerTitle; now the name field holds them. */
const person = (row: Row) => row.ownerTitle || row.name;

export default function Schedules() {
  const router = useRouter();
  const { access, failed } = useAccess();
  const isSuper = access?.isSuper;
  const [rows, setRows] = useState<Row[]>();
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<Row>();
  const [toggling, setToggling] = useState<Row>();
  const [error, setError] = useState("");
  // The logo picked in the open sheet: undefined while unchanged, "" when removed.
  const [logo, setLogo] = useState<string>();
  const online = useOnline();
  const [busy, run] = useBusy();

  useEffect(() => {
    if (isSuper === false) router.replace("/start");
    if (!isSuper) return;
    return onSnapshot(
      collection(db, "diaries"),
      (snap) => setRows(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Row).sort((a, b) => person(a).localeCompare(person(b)))),
      () => setError("Could not load schedules."),
    );
  }, [isSuper, router]);

  async function create(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const text = (key: string) => String(data.get(key)).trim();
    const name = text("name");
    const email = text("email").toLowerCase();
    if (!name) return setError("Enter a name and designation.");
    // Both are written together, so a schedule never exists without an admin.
    const diary = doc(collection(db, "diaries"));
    const batch = writeBatch(db);
    batch.set(diary, { name, timezone: text("timezone"), disabled: false, createdAt: serverTimestamp(), ...(logo ? { logo } : {}) });
    batch.set(doc(diary, "members", email), { email, role: "admin", reminders: false });
    try {
      await batch.commit();
      setAdding(false);
      router.push(`/diaries/${diary.id}/members`);
    } catch {
      setError("Could not create the schedule.");
    }
  }

  async function edit(e: React.FormEvent<HTMLFormElement>, row: Row) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const text = (key: string) => String(data.get(key)).trim();
    if (!text("name")) return setError("Enter a name and designation.");
    try {
      await updateDoc(doc(db, "diaries", row.id), {
        name: text("name"), ownerTitle: deleteField(), timezone: text("timezone"),
        ...(logo === undefined ? {} : { logo: logo || deleteField() }),
      });
      setEditing(undefined);
      setError("");
    } catch {
      setError("Could not update the schedule.");
    }
  }

  async function toggle(row: Row) {
    await updateDoc(doc(db, "diaries", row.id), { disabled: !row.disabled }).catch(() => setError("Could not update the schedule."));
    setToggling(undefined);
  }

  if (failed) return <Notice>Could not load. Check your connection and reload.</Notice>;
  if (!isSuper) return <Loader />;

  return (
    <Page title="Schedules" back="/" action={<Button disabled={!online} onClick={() => { setError(""); setLogo(undefined); setAdding(true); }}>+ New</Button>}>
      {!adding && !editing && <Notice>{error}</Notice>}
      {!rows && !error && <Loader className="py-16" />}
      {rows?.length === 0 && <Notice tone="info">No schedules yet.</Notice>}
      {rows?.map((row) => (
        <Card key={row.id}>
          {/* eslint-disable-next-line @next/next/no-img-element -- a small data URL from Firestore */}
          {row.logo && <img src={row.logo} alt="" className="size-10 shrink-0 rounded-full object-cover" />}
          <div className="min-w-0 flex-1">
            <p className="font-semibold">{person(row)}</p>
            <p className={`text-xs ${row.disabled ? "text-danger" : "text-sage"}`}>{row.disabled ? "Disabled" : "Active"}</p>
          </div>
          <Menu
            label={`Actions for ${person(row)}`}
            actions={[
              { label: "Members", onSelect: () => router.push(`/diaries/${row.id}/members`) },
              ...(online
                ? [
                    { label: "Edit", onSelect: () => { setError(""); setLogo(undefined); setEditing(row); } },
                    { label: row.disabled ? "Enable" : "Disable", danger: !row.disabled, onSelect: () => setToggling(row) },
                  ]
                : []),
            ]}
          />
        </Card>
      ))}
      {adding && (
        <Sheet title="New schedule" onClose={() => setAdding(false)}>
          <form className="flex flex-col gap-4" onSubmit={(e) => run("create", () => create(e))}>
            <Field label="Name and designation" name="name" required maxLength={120} placeholder="e.g. Dr. Ahmed, Director" />
            <Select label="Timezone" name="timezone" defaultValue="Asia/Kolkata">
              {zones.map((z) => <option key={z}>{z}</option>)}
            </Select>
            <Field label="Email of the person who manages it" name="email" type="email" required />
            <LogoField onChange={setLogo} />
            <Notice>{error}</Notice>
            <Button loading={busy === "create"}>Create schedule</Button>
          </form>
        </Sheet>
      )}
      {editing && (
        <Sheet title="Edit schedule" onClose={() => setEditing(undefined)}>
          <form className="flex flex-col gap-4" onSubmit={(e) => run("edit", () => edit(e, editing))}>
            <Field label="Name and designation" name="name" required maxLength={120} defaultValue={person(editing)} />
            <Select label="Timezone" name="timezone" defaultValue={editing.timezone ?? "Asia/Kolkata"}>
              {zones.map((z) => <option key={z}>{z}</option>)}
            </Select>
            <LogoField initial={editing.logo} onChange={setLogo} />
            <Notice>{error}</Notice>
            <Button loading={busy === "edit"}>Save</Button>
          </form>
        </Sheet>
      )}
      {toggling && (
        <Sheet title={`${toggling.disabled ? "Enable" : "Disable"} ${person(toggling)}?`} onClose={() => setToggling(undefined)}>
          <p className="text-sm text-muted">
            {toggling.disabled ? "Its members get access again." : "Members lose access until you enable it. Nothing is deleted."}
          </p>
          <Button loading={busy === "toggle"} onClick={() => run("toggle", () => toggle(toggling))}>{toggling.disabled ? "Enable" : "Disable"}</Button>
        </Sheet>
      )}
    </Page>
  );
}
