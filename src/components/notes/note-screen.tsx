"use client";
import { collection, deleteDoc, doc, setDoc } from "firebase/firestore";
import { useEffect, useRef, useState } from "react";
import { Sheet } from "@/components/page";
import { Button, Notice } from "@/components/ui";
import { animateOut } from "@/lib/animate-out";
import { db } from "@/lib/firebase";
import { Conflict, saveIfUnchanged } from "@/lib/save";
import { useBusy } from "@/lib/use-busy";
import { DrawEditor } from "./draw-editor";
import { TextEditor } from "./text-editor";

export type NoteData = { kind: "text" | "draw"; folderId: string; title: string; body: string; text: string; strokes: string; updatedAt: number };
export type Note = NoteData & { id: string; version: number };
export type Folder = { id: string; name: string };

const slideAway = (el: HTMLElement | null) => el ? () => animateOut(el, { opacity: 0, translate: "0 32px" }, 220) : undefined;

/** Full-screen editor. Leaving it saves. */
export function NoteScreen({ diaryId, note, initial, folders, onClose }: {
  diaryId: string; note?: Note; initial: NoteData; folders: Folder[]; onClose: () => void;
}) {
  const [data, setData] = useState(initial);
  const [error, setError] = useState("");
  const [busy, run] = useBusy();
  const [confirming, setConfirming] = useState<"delete" | "discard">();
  const dirty = useRef(false);
  const change = (patch: Partial<NoteData>) => { dirty.current = true; setData((d) => ({ ...d, ...patch })); };

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => { if (dirty.current) e.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);

  async function done() {
    const empty = !data.title.trim() && !data.text.trim() && (!data.strokes || data.strokes === "[]");
    if (!dirty.current || (!note && empty)) return onClose();
    // Firestore limits one document to 1 MB.
    if (new Blob([data.body, data.text, data.strokes]).size > 900_000) return setError("This note is too large. Split it into two notes.");
    if (!navigator.onLine) return setError("You are offline. Reconnect to save, or discard your changes.");
    setError("");
    const next = { ...data, title: data.title.trim(), updatedAt: Date.now() };
    try {
      if (note) await saveIfUnchanged(doc(db, "diaries", diaryId, "notes", note.id), note.version, next);
      else await setDoc(doc(collection(db, "diaries", diaryId, "notes")), { ...next, version: 1 });
      dirty.current = false;
      onClose();
    } catch (e) {
      setError(e instanceof Conflict
        ? "Someone else changed this note. Copy what you need, then discard your changes."
        : "Could not save. Check your connection and try again.");
    }
  }

  async function remove() {
    try {
      await deleteDoc(doc(db, "diaries", diaryId, "notes", note!.id));
      dirty.current = false;
      onClose();
    } catch {
      setConfirming(undefined);
      setError("Could not delete.");
    }
  }

  return (
    <div ref={slideAway} className="fixed inset-0 z-10 animate-slide-up overflow-y-auto bg-paper">
      <div className="mx-auto max-w-2xl px-4 pb-10">
        <div className="flex items-center justify-between py-4">
          <button className="font-semibold text-coral" disabled={Boolean(busy)} onClick={() => run("done", done)}>‹ Notes</button>
          <Button loading={busy === "done"} disabled={Boolean(busy)} onClick={() => run("done", done)}>Done</Button>
        </div>
        <Notice>{error}</Notice>
        <input aria-label="Title" placeholder="Title" maxLength={120} value={data.title} onChange={(e) => change({ title: e.target.value })}
          className="mb-3 w-full bg-transparent font-serif text-2xl font-semibold outline-none" />
        {data.kind === "text"
          ? <TextEditor body={initial.body} onChange={(body, text) => change({ body, text })} />
          : <DrawEditor strokes={initial.strokes} onChange={(strokes) => change({ strokes })} />}
        <div className="mt-6 flex items-center justify-between gap-3 text-sm">
          <label className="text-muted">
            Folder{" "}
            <select value={folders.some((f) => f.id === data.folderId) ? data.folderId : ""} onChange={(e) => change({ folderId: e.target.value })}
              className="rounded-full border border-line bg-paper px-3 py-1.5 text-ink">
              <option value="">None</option>
              {folders.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
            </select>
          </label>
          <button className="font-semibold text-danger" onClick={() => setConfirming(note && navigator.onLine ? "delete" : "discard")}>{note ? "Delete note" : "Discard"}</button>
          {note && error && <button className="font-semibold text-danger" onClick={() => setConfirming("discard")}>Discard changes</button>}
        </div>
      </div>
      {confirming && (
        <Sheet title={confirming === "delete" ? "Delete note?" : "Discard changes?"} onClose={() => setConfirming(undefined)}>
          <p className="text-sm text-muted">This cannot be undone.</p>
          <Button loading={busy === "delete"} onClick={confirming === "delete" ? () => run("delete", remove) : () => { dirty.current = false; onClose(); }}>
            {confirming === "delete" ? "Delete" : "Discard"}
          </Button>
        </Sheet>
      )}
    </div>
  );
}
