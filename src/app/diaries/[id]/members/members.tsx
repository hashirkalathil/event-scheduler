"use client";
import { deleteDoc, deleteField, doc, getDoc, setDoc, updateDoc, writeBatch } from "firebase/firestore";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { DockActions } from "@/components/dock";
import { Menu } from "@/components/menu";
import { Card, Page, Select, Sheet } from "@/components/page";
import { Button, Field, Loader, Notice } from "@/components/ui";
import type { Role } from "@/lib/diaries";
import { db } from "@/lib/firebase";
import { resizeLogo } from "@/lib/logo";
import { useBrand } from "@/lib/use-brand";
import { useItems } from "@/lib/use-diary";
import { useAccess } from "@/lib/use-access";
import { useBusy } from "@/lib/use-busy";
import { useOnline } from "@/lib/use-online";

type Member = { email: string; role: Role; reminders?: boolean };
const roleOptions = (
  <>
    <option value="admin">Admin</option>
    <option value="editor">Editor</option>
    <option value="viewer">Viewer</option>
  </>
);

export default function Members() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { email: me, access, failed } = useAccess();
  const allowed = access && (access.isSuper || access.diaries.some((d) => d.id === id && d.role === "admin"));
  const [name, setName] = useState("");
  const { items, error: loadError } = useItems<Member>(id, "members", Boolean(allowed));
  const members = items && [...items].sort((a, b) => a.email.localeCompare(b.email));
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState<Member>();
  const [editing, setEditing] = useState<Member>();
  const [error, setError] = useState("");
  const online = useOnline();
  const [busy, run] = useBusy();
  const [copied, setCopied] = useState(false);
  const isAdmin = access?.diaries.some((d) => d.id === id && d.role === "admin");
  const logo = useBrand(isAdmin ? id : undefined)?.logo;

  async function changeLogo(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError("");
    try {
      await updateDoc(doc(db, "diaries", id), { logo: await resizeLogo(file) });
    } catch (err) {
      setError(err instanceof Error && !("code" in err) ? err.message : "Could not save the logo.");
    }
  }

  useEffect(() => {
    if (allowed === false) router.replace("/start");
    if (!allowed) return;
    getDoc(doc(db, "diaries", id)).then((d) => setName(d.data()?.ownerTitle || d.data()?.name || ""));
  }, [allowed, id, router]);

  const admins = members?.filter((m) => m.role === "admin").length ?? 0;
  const ref = (email: string) => doc(db, "diaries", id, "members", email);
  const failure = () => setError("Could not save. You may no longer have permission.");

  async function add(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const email = String(data.get("email")).trim().toLowerCase();
    if (members?.some((m) => m.email === email)) return setError("This person is already a member.");
    try {
      await setDoc(ref(email), { email, role: data.get("role"), reminders: false });
      setAdding(false);
      setError("");
    } catch {
      failure();
    }
  }

  async function edit(e: React.FormEvent<HTMLFormElement>, member: Member) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const email = String(data.get("email")).trim().toLowerCase();
    const role = (data.get("role") as Role | null) ?? member.role; // locked for the only admin
    if (email !== member.email && members?.some((m) => m.email === email)) return setError("This person is already a member.");
    try {
      if (email === member.email) await updateDoc(ref(email), { role });
      else {
        // The email is the record's ID, so add the new one and remove the old one together.
        const batch = writeBatch(db);
        batch.set(ref(email), { email, role, reminders: member.reminders ?? false });
        batch.delete(ref(member.email));
        await batch.commit();
      }
      setEditing(undefined);
      setError("");
    } catch {
      failure();
    }
  }

  async function remove(member: Member) {
    await deleteDoc(ref(member.email)).catch(failure);
    setRemoving(undefined);
  }

  // The footer's + adds a user. A super admin who is not a member has no footer, so gets a header button.
  const inDock = access?.diaries.some((d) => d.id === id);
  const startAdding = () => { setError(""); setAdding(true); };

  if (failed) return <Notice>Could not load. Check your connection and reload.</Notice>;
  if (!allowed) return <Loader />;

  return (
    <Page
      title="Members"
      subtitle={inDock ? undefined : name}
      back={inDock ? undefined : "/diaries"}
      action={!inDock && <Button disabled={!online} onClick={startAdding}>+ Add</Button>}
    >
      {!adding && !editing && <Notice>{error}</Notice>}
      {loadError && <Notice>Could not load members.</Notice>}
      {!members && !loadError && <Loader className="py-16" />}
      {members?.map((m) => {
        const onlyAdmin = m.role === "admin" && admins === 1;
        const self = m.email === me;
        return (
          <Card key={m.email}>
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{m.email}</p>
              {(self || onlyAdmin) && <p className="text-xs text-muted">{self ? "You" : "Only admin"}</p>}
            </div>
            <span className="rounded-full bg-cream px-3 py-1 text-xs font-semibold capitalize">{m.role}</span>
            {/* You cannot change yourself, and the only admin cannot be removed. */}
            {online && !self ? (
              <Menu
                label={`Actions for ${m.email}`}
                actions={[
                  { label: "Edit", onSelect: () => { setError(""); setEditing(m); } },
                  ...(onlyAdmin ? [] : [{ label: "Remove", danger: true, onSelect: () => setRemoving(m) }]),
                ]}
              />
            ) : <span className="size-9" />}
          </Card>
        );
      })}
      {isAdmin && (
        <Card>
          <span className="flex size-12 shrink-0 items-center justify-center overflow-clip rounded-full bg-cream text-xs text-muted">
            {/* eslint-disable-next-line @next/next/no-img-element -- a small data URL from Firestore */}
            {logo ? <img src={logo} alt="Schedule logo" className="size-full object-cover" /> : "None"}
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-semibold">Logo</p>
            <p className="text-xs text-muted">Shown as the site logo to everyone in this schedule.</p>
          </div>
          {online && (
            <div className="flex gap-2">
              <label className={`cursor-pointer rounded-full border border-coral px-4 py-2 text-sm font-semibold text-coral ${busy === "logo" ? "opacity-50" : ""}`}>
                {logo ? "Change" : "Upload"}
                <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" disabled={busy === "logo"}
                  onChange={(e) => run("logo", () => changeLogo(e))} />
              </label>
              {logo && (
                <button type="button" className="px-2 text-sm font-semibold text-danger" disabled={busy === "logo"}
                  onClick={() => run("logo", () => updateDoc(doc(db, "diaries", id), { logo: deleteField() }).catch(() => setError("Could not remove the logo.")))}>
                  Remove
                </button>
              )}
            </div>
          )}
        </Card>
      )}
      <p className="text-center text-xs text-muted">No email is sent. Share the sign-up link with people you add.</p>
      <Button
        variant="outline"
        onClick={() => navigator.clipboard.writeText(`${location.origin}/signup`).then(() => setCopied(true), () => setError(`Share this link: ${location.origin}/signup`))}
      >
        {copied ? "Link copied" : "Copy sign-up link"}
      </Button>
      <div className="h-24" />
      <DockActions addLabel="Add user" onAdd={online ? startAdding : undefined} />
      {adding && (
        <Sheet title="Add user" onClose={() => setAdding(false)}>
          <form className="flex flex-col gap-4" onSubmit={(e) => run("add", () => add(e))}>
            <Field label="Email" name="email" type="email" required />
            <Select label="Role" name="role" defaultValue="editor">{roleOptions}</Select>
            <p className="text-xs text-muted">Editors add and change entries. Viewers only read and cannot see notes.</p>
            <Notice>{error}</Notice>
            <Button loading={busy === "add"}>Add user</Button>
          </form>
        </Sheet>
      )}
      {editing && (
        <Sheet title="Edit user" onClose={() => setEditing(undefined)}>
          <form className="flex flex-col gap-4" onSubmit={(e) => run("edit", () => edit(e, editing))}>
            <Field label="Email" name="email" type="email" required defaultValue={editing.email} />
            <Select label="Role" name="role" defaultValue={editing.role} disabled={editing.role === "admin" && admins === 1}>{roleOptions}</Select>
            {editing.role === "admin" && admins === 1 && <p className="text-xs text-muted">The only admin keeps the admin role.</p>}
            <p className="text-xs text-muted">Changing the email moves access to the new address.</p>
            <Notice>{error}</Notice>
            <Button loading={busy === "edit"}>Save</Button>
          </form>
        </Sheet>
      )}
      {removing && (
        <Sheet title="Remove user?" onClose={() => setRemoving(undefined)}>
          <p className="text-sm text-muted">{removing.email} will lose access to this schedule. Their entries stay.</p>
          <Button loading={busy === "remove"} onClick={() => run("remove", () => remove(removing))}>Remove</Button>
        </Sheet>
      )}
    </Page>
  );
}
