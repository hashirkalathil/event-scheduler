"use client";
import { collection, deleteDoc, doc, setDoc, updateDoc, increment } from "firebase/firestore";
import { useState } from "react";
import { DockActions } from "@/components/dock";
import { Menu } from "@/components/menu";
import { Card, Page, Sheet } from "@/components/page";
import { Calendar } from "@/components/schedule/calendar";
import { Button, Field, Loader, Notice } from "@/components/ui";
import { formatDate, nowIn } from "@/lib/dates";
import type { Priority } from "@/lib/events";
import { db } from "@/lib/firebase";
import { useBusy } from "@/lib/use-busy";
import { Conflict, saveIfUnchanged, webLink } from "@/lib/save";
import { useDiary, useItems } from "@/lib/use-diary";

type Todo = { id: string; date: string; title: string; priority: Priority; link: string; done: boolean; version: number };

const rank = { high: 0, medium: 1, low: 2 };
const order = (a: Todo, b: Todo) => Number(a.done) - Number(b.done) || rank[a.priority] - rank[b.priority] || a.title.localeCompare(b.title);
const bar = { high: "bg-coral", medium: "bg-amber", low: "bg-sage" };

export default function Todos() {
  const { id, diary, zone, canEdit, failed } = useDiary();
  const { items, error: loadError } = useItems<Omit<Todo, "id">>(id, "todos", Boolean(diary));
  const [picked, setPicked] = useState("");
  const [calendar, setCalendar] = useState(false);
  const [editing, setEditing] = useState<{ todo?: Todo }>();
  const [removing, setRemoving] = useState<Todo>();
  const [priority, setPriority] = useState<Priority>("medium");
  const [error, setError] = useState("");
  const [busy, run] = useBusy();

  if (failed || loadError) return <Notice>Could not load. Check your connection and reload.</Notice>;
  if (!diary || !zone || !items) return <Page title="To-Do"><Loader /></Page>;

  const today = nowIn(zone).date;
  const day = picked || today;
  const overdue = day === today ? items.filter((t) => !t.done && t.date < today).sort(order) : [];
  const list = items.filter((t) => t.date === day).sort(order);
  const ref = (todoId: string) => doc(db, "diaries", id, "todos", todoId);
  const failure = () => setError("Could not save. Check your connection and permission.");
  const open = (todo?: Todo) => { setError(""); setPriority(todo?.priority ?? "medium"); setEditing({ todo }); };

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const text = (key: string) => String(form.get(key)).trim();
    const data = { date: text("date"), title: text("title"), link: webLink(text("link")), priority };
    if (!data.title) return setError("Enter the task.");
    if (text("link") && !data.link) return setError("Enter a web link.");
    try {
      if (editing?.todo) await saveIfUnchanged(ref(editing.todo.id), editing.todo.version, data);
      else await setDoc(doc(collection(db, "diaries", id, "todos")), { ...data, done: false, version: 1 });
      setEditing(undefined);
      setPicked(data.date);
    } catch (err) {
      if (err instanceof Conflict) setError("Someone else changed this task. Close and open it again.");
      else failure();
    }
  }

  const row = (t: Todo) => (
    <Card key={t.id}>
      <span className={`h-10 w-1 rounded ${t.done ? "bg-line" : bar[t.priority]}`} />
      <div className="min-w-0 flex-1">
        <p className={`break-words font-semibold ${t.done ? "text-muted line-through" : ""}`}>{t.title}</p>
        <p className="text-xs text-muted">
          <span className="capitalize">{t.priority}</span>{t.date !== day && ` · from ${formatDate(t.date, { day: "numeric", month: "short" })}`}
          {webLink(t.link) && <> · <a href={webLink(t.link)} target="_blank" rel="noopener noreferrer" className="text-coral">Open link</a></>}
        </p>
      </div>
      <button
        role="checkbox" aria-checked={t.done} aria-label={`Done: ${t.title}`} disabled={!canEdit}
        onClick={() => updateDoc(ref(t.id), { done: !t.done, version: increment(1) }).catch(failure)}
        className={`size-8 shrink-0 rounded-full border-2 ${t.done ? "border-sage bg-sage text-paper" : "border-line"}`}
      >
        {t.done && <span className="inline-block animate-pop">✓</span>}
      </button>
      {canEdit && (
        <Menu
          label={`Actions for ${t.title}`}
          actions={[
            { label: "Edit", onSelect: () => open(t) },
            { label: "Delete", danger: true, onSelect: () => setRemoving(t) },
          ]}
        />
      )}
    </Card>
  );

  return (
    <Page
      title="To-Do"
      action={<button className="rounded-full bg-paper/10 px-4 py-2 text-sm font-semibold" onClick={() => setCalendar(true)}>{day === today ? "Today" : formatDate(day, { day: "numeric", month: "short" })} ▾</button>}
    >
      {!editing && <Notice>{error}</Notice>}
      {overdue.length > 0 && <h2 className="text-xs font-bold uppercase text-danger">Overdue</h2>}
      {overdue.map(row)}
      <h2 className="text-xs font-bold uppercase text-muted">
        {formatDate(day, { day: "numeric", month: "long" })}{list.length > 0 && ` · ${list.filter((t) => t.done).length} of ${list.length} done`}
      </h2>
      {list.map(row)}
      {!list.length && <Notice tone="info">No to-dos for this day.</Notice>}
      <div className="h-24" />
      <DockActions onActive={() => setPicked("")} addLabel="Add to-do" onAdd={canEdit ? () => open() : undefined} />

      {calendar && <Calendar selected={day} today={today} events={[]} onClose={() => setCalendar(false)} onPick={(d) => { setPicked(d); setCalendar(false); }} />}
      {editing && (
        <Sheet title={editing.todo ? "Edit to-do" : "New to-do"} onClose={() => setEditing(undefined)}>
          <form className="flex flex-col gap-4" onSubmit={(e) => run("save", () => submit(e))}>
            <fieldset className="flex gap-2">
              <legend className="mb-1.5 text-sm font-medium">Priority</legend>
              {(["high", "medium", "low"] as const).map((p) => (
                <button key={p} type="button" aria-pressed={priority === p} onClick={() => setPriority(p)}
                  className={`flex-1 rounded-xl border py-2 text-sm capitalize ${priority === p ? "border-coral bg-coral/10 font-semibold text-coral" : "border-line text-muted"}`}>
                  {p}
                </button>
              ))}
            </fieldset>
            <Field label="Date" name="date" type="date" required defaultValue={editing.todo?.date ?? day} />
            <Field label="Task" name="title" required maxLength={300} defaultValue={editing.todo?.title} />
            <Field label="Link (optional)" name="link" inputMode="url" maxLength={500} defaultValue={editing.todo?.link} />
            <Notice>{error}</Notice>
            <Button loading={busy === "save"}>Save</Button>
          </form>
        </Sheet>
      )}
      {removing && (
        <Sheet title="Delete to-do?" onClose={() => setRemoving(undefined)}>
          <p className="text-sm text-muted">“{removing.title}” will be deleted. This cannot be undone.</p>
          <Button onClick={() => { deleteDoc(ref(removing.id)).catch(failure); setRemoving(undefined); }}>Delete</Button>
        </Sheet>
      )}
    </Page>
  );
}
