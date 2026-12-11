"use client";
import { collection, doc, setDoc, updateDoc, writeBatch } from "firebase/firestore";
import { useState } from "react";
import { DockActions } from "@/components/dock";
import { Menu } from "@/components/menu";
import { NoteScreen, type Folder, type Note, type NoteData } from "@/components/notes/note-screen";
import { Page, Sheet } from "@/components/page";
import { Button, Field, Loader, Notice } from "@/components/ui";
import { db } from "@/lib/firebase";
import { useDiary, useItems } from "@/lib/use-diary";

export default function Notes() {
  const { id, diary, canEdit, failed } = useDiary({ writersOnly: true });
  const { items: notes, error: notesError } = useItems<Omit<Note, "id">>(id, "notes", Boolean(diary));
  const { items: folders, error: foldersError } = useItems<Omit<Folder, "id">>(id, "folders", Boolean(diary));
  const [folderId, setFolderId] = useState("");
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState<{ note?: Note; initial: NoteData }>();
  const [sheet, setSheet] = useState<"new" | "folder" | "rename" | "delete">();
  const [error, setError] = useState("");
  const [target, setTarget] = useState<Folder>();

  if (failed || notesError || foldersError) return <Notice>Could not load. Check your connection and reload.</Notice>;
  if (!diary || !notes || !folders) return <Page title="Notes"><Loader /></Page>;

  const folder = folders.find((f) => f.id === folderId);
  const known = new Set(folders.map((f) => f.id));
  const home = (n: Note) => (known.has(n.folderId) ? n.folderId : "");
  const query = search.trim().toLowerCase();
  // Searching looks everywhere; otherwise show the current folder.
  const shown = notes
    .filter((n) => (query ? `${n.title} ${n.text}`.toLowerCase().includes(query) : home(n) === (folder?.id ?? "")))
    .sort((a, b) => b.updatedAt - a.updatedAt);
  const failure = () => setError("Could not save. Check your connection and permission.");

  const create = (kind: NoteData["kind"]) => {
    setSheet(undefined);
    setOpen({ initial: { kind, folderId: folder?.id ?? "", title: "", body: "", text: "", strokes: "", updatedAt: 0 } });
  };

  function saveFolder(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const name = String(new FormData(e.currentTarget).get("name")).trim();
    if (!name) return;
    const saved = sheet === "rename" && target
      ? updateDoc(doc(db, "diaries", id, "folders", target.id), { name })
      : setDoc(doc(collection(db, "diaries", id, "folders")), { name });
    saved.catch(failure);
    setSheet(undefined);
  }

  // Notes move out of a deleted folder; they are never deleted with it.
  function deleteFolder() {
    // No "target!.id" here: the React compiler would read it while rendering and crash.
    const gone = target?.id;
    if (!gone) return;
    const batch = writeBatch(db);
    for (const n of notes!) if (n.folderId === gone) batch.update(doc(db, "diaries", id, "notes", n.id), { folderId: "" });
    batch.delete(doc(db, "diaries", id, "folders", gone));
    batch.commit().catch(failure);
    setSheet(undefined);
    if (gone === folderId) setFolderId("");
  }

  const folderActions = (f: Folder) => [
    { label: "Rename", onSelect: () => { setTarget(f); setSheet("rename"); } },
    { label: "Delete", danger: true, onSelect: () => { setTarget(f); setSheet("delete"); } },
  ];

  const tile = "flex min-h-32 flex-col justify-between rounded-3xl border border-line bg-paper p-4 text-left";

  return (
    <Page
      title={folder?.name ?? "Notes"}
      action={!folder && canEdit && <button className="rounded-full bg-paper/10 px-4 py-2 text-sm font-semibold" onClick={() => setSheet("folder")}>+ Folder</button>}
    >
      {folder && (
        <div className="flex items-center justify-between text-sm font-semibold">
          <button className="text-coral" onClick={() => setFolderId("")}>‹ All notes</button>
          {canEdit && <Menu label={`Actions for ${folder.name}`} actions={folderActions(folder)} />}
        </div>
      )}
      <Notice>{error}</Notice>
      <input aria-label="Search notes" placeholder="Search notes" value={search} onChange={(e) => setSearch(e.target.value)}
        className="rounded-full border border-line bg-paper px-5 py-3 text-sm outline-none focus:border-coral" />
      {!folder && !query && folders.length > 0 && (
        <div className="stagger grid grid-cols-2 gap-3 sm:grid-cols-3">
          {[...folders].sort((a, b) => a.name.localeCompare(b.name)).map((f) => (
            <div key={f.id} className="relative">
              <button className={`${tile} min-h-24 size-full bg-amber/15 pr-10`} onClick={() => setFolderId(f.id)}>
                <span className="break-words font-bold">{f.name}</span>
                <span className="text-xs text-muted">{notes.filter((n) => n.folderId === f.id).length} notes</span>
              </button>
              {canEdit && (
                <div className="absolute right-1 top-2">
                  <Menu label={`Actions for ${f.name}`} actions={folderActions(f)} />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      <div className="stagger grid grid-cols-2 gap-3 sm:grid-cols-3">
        {shown.map((n) => (
          <button key={n.id} className={tile} onClick={() => setOpen({ note: n, initial: n })}>
            <span className="break-words font-bold">{n.title || "Untitled"}</span>
            <span className="line-clamp-3 break-words text-xs text-muted">{n.kind === "draw" ? "✎ Drawing" : n.text}</span>
            <span className="text-[11px] font-semibold text-muted">{new Date(n.updatedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</span>
          </button>
        ))}
      </div>
      {!shown.length && <Notice tone="info">{query ? "No matching notes." : "No notes here yet."}</Notice>}
      <div className="h-24" />
      <DockActions onActive={() => setFolderId("")} addLabel="Add note" onAdd={canEdit ? () => setSheet("new") : undefined} />

      {sheet === "new" && (
        <Sheet title="New note" onClose={() => setSheet(undefined)}>
          <Button onClick={() => create("text")}>Text note</Button>
          <Button variant="outline" onClick={() => create("draw")}>Drawing</Button>
        </Sheet>
      )}
      {(sheet === "folder" || sheet === "rename") && (
        <Sheet title={sheet === "rename" ? "Rename folder" : "New folder"} onClose={() => setSheet(undefined)}>
          <form className="flex flex-col gap-4" onSubmit={saveFolder}>
            <Field label="Folder name" name="name" required maxLength={60} defaultValue={sheet === "rename" ? target?.name : ""} />
            <Button>Save</Button>
          </form>
        </Sheet>
      )}
      {sheet === "delete" && (
        <Sheet title="Delete folder?" onClose={() => setSheet(undefined)}>
          <p className="text-sm text-muted">Its notes are kept and move back to Notes.</p>
          <Button onClick={deleteFolder}>Delete folder</Button>
        </Sheet>
      )}
      {open && <NoteScreen diaryId={id} note={open.note} initial={open.initial} folders={folders} onClose={() => setOpen(undefined)} />}
    </Page>
  );
}
