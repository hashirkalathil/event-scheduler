"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Brand } from "@/components/brand";
import { DockActions } from "@/components/dock";
import { Menu } from "@/components/menu";
import { Sheet } from "@/components/page";
import { Calendar } from "@/components/schedule/calendar";
import { EventForm } from "@/components/schedule/event-form";
import { ExportSheet } from "@/components/schedule/export-sheet";
import { Banners, Timeline } from "@/components/schedule/timeline";
import { Button, Loader, Notice } from "@/components/ui";
import { addDays, formatDate, nowIn, weekday } from "@/lib/dates";
import { Conflict, createEvent, deleteEvent, eventsOn, updateEvent, type EventData, type EventDoc, type Scope } from "@/lib/events";
import { pickNow } from "@/lib/overlap";
import { useBusy } from "@/lib/use-busy";
import { logOut } from "@/lib/log-out";
import { useDiary, useItems } from "@/lib/use-diary";
import { useTravel } from "@/lib/use-travel";

type Editing = { event?: EventDoc; initial: EventData; key: number; deleting?: boolean };
type Asking = { kind: "save"; data: EventData } | { kind: "delete" } | { kind: "conflict" };

const blank = (date: string): EventData =>
  ({ date, time: "09:00", endTime: "", title: "", priority: "medium", contact: "", phone: "", mapUrl: "", repeat: "none", until: "" });

export default function Schedule() {
  const { id, diary, zone, canEdit, failed, isSuper } = useDiary();
  const router = useRouter();
  const { items: events, error: loadError } = useItems<EventDoc>(id, "events", Boolean(diary));
  const [picked, setPicked] = useState("");
  const [calendar, setCalendar] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [editing, setEditing] = useState<Editing>();
  const [asking, setAsking] = useState<Asking>();
  const [error, setError] = useState("");
  const [busy, track] = useBusy();
  const [clock, setClock] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setClock(new Date()), 30_000);
    return () => clearInterval(timer);
  }, []);

  const day = picked || (zone ? nowIn(zone, clock).date : "");
  const all = eventsOn(events ?? [], day);
  const banners = all.filter((e) => e.endDate);
  const list = all.filter((e) => !e.endDate);
  const travel = useTravel(id, list, Boolean(diary));

  if (failed) return <Notice>Could not load. Check your connection and reload.</Notice>;
  if (!diary || !zone || !events) return loadError ? <Notice>Could not load the schedule.</Notice> : <Loader />;

  const now = nowIn(zone, clock);
  const highlight = day === now.date ? pickNow(list, now.time) : { alsoNow: [] };
  const monday = addDays(day, -((weekday(day) + 6) % 7));

  const open = (event: EventDoc | undefined, initial: EventData) => { setError(""); setEditing({ event, initial, key: Date.now() }); };
  const close = () => { setEditing(undefined); setAsking(undefined); };

  async function run(action: () => Promise<unknown>) {
    setError("");
    try {
      await action();
      close();
    } catch (e) {
      if (e instanceof Conflict) setAsking({ kind: "conflict" });
      else { setAsking(undefined); setError("Could not save. Check your connection and permission."); }
    }
  }

  const save = (data: EventData, scope: Scope) =>
    track(`save-${scope}`, () => run(async () => {
      if (editing?.event) await updateEvent(id, editing.event, day, data, scope);
      else await createEvent(id, data);
      setPicked(data.date);
    }));
  const remove = (scope: Scope) => track(`delete-${scope}`, () => run(() => deleteEvent(id, events, editing!.event!, day, scope)));
  const repeats = editing?.event && editing.event.repeat !== "none";
  const subs = editing?.event?.endDate ? events.filter((e) => e.parentId === editing.event!.id).length : 0;
  const parent = events.find((e) => e.id === editing?.initial.parentId);
  const actions = canEdit ? {
    edit: (e: EventDoc) => open(e, { ...e, date: e.endDate ? e.date : day }),
    duplicate: ({ date, time, endTime, endDate, title, priority, contact, phone, mapUrl, parentId }: EventDoc) =>
      open(undefined, { date: endDate ? date : day, time, endTime, endDate, title, priority, contact, phone, mapUrl, repeat: "none", until: "", ...(parentId && { parentId }) }),
    remove: (e: EventDoc) => { setError(""); setEditing({ event: e, initial: e, key: Date.now(), deleting: true }); setAsking({ kind: "delete" }); },
    addSub: (e: EventDoc) => open(undefined, { ...blank(day), parentId: e.id }),
  } : undefined;

  return (
    <main className="mx-auto min-h-dvh w-full max-w-2xl pb-28">
      <header className="relative overflow-clip rounded-b-[36px] bg-ink px-5 pb-5 pt-6 text-paper">
        <div className="absolute -right-16 -top-24 size-56 rounded-full bg-coral/90" />
        <div className="absolute -right-10 top-10 size-24 rounded-full bg-amber/90" />
        <div className="relative">
          <div className="flex items-center justify-between">
            <Brand title="Today" className="text-sm" />
            <Menu onDark label="Account" actions={[
              ...(isSuper ? [{ label: "All schedules", onSelect: () => router.push("/diaries") }] : []),
              { label: "Log out", onSelect: () => logOut() },
            ]} />
          </div>
          <button className="block text-left" onClick={() => setCalendar(true)}>
            <span key={day} className="block animate-enter font-serif text-4xl font-semibold">{formatDate(day, { weekday: "long" })}</span>
            <span className="text-sm text-paper/70">
              {formatDate(day, { day: "numeric", month: "long", year: "numeric" })} · {all.length || "No"} programme{all.length === 1 ? "" : "s"} ▾
            </span>
          </button>
          <div className="mt-5 flex items-center gap-1">
            <button aria-label="Previous week" className="px-1 text-xl" onClick={() => setPicked(addDays(day, -7))}>‹</button>
            {Array.from({ length: 7 }, (_, i) => {
              const d = addDays(monday, i);
              return (
                <button
                  key={d} onClick={() => setPicked(d)} aria-pressed={d === day} aria-label={formatDate(d, { dateStyle: "full" })}
                  className={`flex h-20 flex-1 flex-col items-center justify-center gap-1 rounded-full ${d === day ? "bg-paper text-ink" : "bg-paper/10"}`}
                >
                  <span className="text-[11px] font-semibold opacity-60">{formatDate(d, { weekday: "narrow" })}</span>
                  <span className="font-serif text-lg">{Number(d.slice(8))}</span>
                  <span className={`size-1.5 rounded-full ${eventsOn(events, d).length ? "bg-coral" : ""}`} />
                </button>
              );
            })}
            <button aria-label="Next week" className="px-1 text-xl" onClick={() => setPicked(addDays(day, 7))}>›</button>
          </div>
        </div>
      </header>

      <section key={day} className="animate-enter p-4">
        {!editing && <Notice>{error}</Notice>}
        {all.length ? (
          <>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-serif text-xl font-semibold">Your day</h2>
              <button className="text-sm font-semibold text-coral" onClick={() => setExporting(true)}>Export ↗</button>
            </div>
            <Banners events={banners} day={day} actions={actions} />
            {list.length ? <Timeline events={list} {...highlight} now={now.time} travel={travel} actions={actions} />
              : <p className="py-6 text-center text-sm text-muted">{canEdit ? "No timed programmes. Add one from the ⋯ menu above or with +." : "No timed programmes."}</p>}
          </>
        ) : (
          <div className="py-16 text-center">
            <div className="mx-auto mb-5 flex size-32 items-center justify-center rounded-full bg-coral/10 text-5xl text-coral">☼</div>
            <h2 className="font-serif text-2xl font-semibold">A free day</h2>
            <p className="mt-2 text-sm text-muted">{canEdit ? "Nothing planned. Tap + to add a programme." : "Nothing planned."}</p>
            <button className="mt-4 text-sm font-semibold text-coral" onClick={() => setExporting(true)}>Export ↗</button>
          </div>
        )}
      </section>

      <DockActions onActive={() => setPicked("")} addLabel="Add programme" onAdd={canEdit ? () => open(undefined, blank(day)) : undefined} />

      {exporting && <ExportSheet diaryId={id} day={day} today={now.date} events={events} onClose={() => setExporting(false)} />}
      {calendar && (
        <Calendar selected={day} today={now.date} events={events} onClose={() => setCalendar(false)} onPick={(d) => { setPicked(d); setCalendar(false); }} />
      )}
      {editing && !editing.deleting && (
        <EventForm
          key={editing.key}
          title={editing.event ? "Edit programme" : "New programme"}
          initial={editing.initial}
          events={events}
          editingId={editing.event?.id}
          parent={parent}
          error={error}
          busy={Boolean(busy)}
          onClose={close}
          onSave={(data) => (repeats ? setAsking({ kind: "save", data }) : save(data, "all"))}
        />
      )}
      {asking?.kind === "save" && (
        <Sheet title="Edit repeating programme" onClose={() => setAsking(undefined)}>
          <p className="text-sm text-muted">Apply your changes to:</p>
          <Button loading={busy === "save-one"} disabled={Boolean(busy)} onClick={() => save(asking.data, "one")}>This one only</Button>
          <Button loading={busy === "save-all"} disabled={Boolean(busy)} variant="outline" onClick={() => save(asking.data, "all")}>All repeats</Button>
        </Sheet>
      )}
      {asking?.kind === "delete" && (
        <Sheet title="Delete programme?" onClose={close}>
          <p className="text-sm text-muted">This cannot be undone.</p>
          <Button loading={busy === "delete-one"} disabled={Boolean(busy)} onClick={() => remove("one")}>{repeats ? "Delete this one" : subs > 0 ? "Delete programme only" : "Delete"}</Button>
          {(repeats || subs > 0) && <Button loading={busy === "delete-all"} disabled={Boolean(busy)} variant="outline" onClick={() => remove("all")}>{repeats ? "Delete all repeats" : `Delete with ${subs} sub-programme${subs > 1 ? "s" : ""}`}</Button>}
        </Sheet>
      )}
      {asking?.kind === "conflict" && (
        <Sheet title="This programme changed" onClose={close}>
          <p className="text-sm text-muted">Someone else saved changes while you were editing. Close this and open it again to see the latest.</p>
          <Button onClick={close}>OK</Button>
        </Sheet>
      )}
    </main>
  );
}
