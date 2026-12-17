"use client";
import { useState } from "react";
import { Select, Sheet } from "@/components/page";
import { Button, Field, Notice } from "@/components/ui";
import { timeRange } from "@/components/schedule/timeline";
import { daysBetween } from "@/lib/dates";
import { clashesFor, type EventData, type EventDoc, type Priority } from "@/lib/events";
import type { Repeat } from "@/lib/repeat";

/** A sub-programme must stay inside its parent's dates; a multi-day programme is at most this long. */
const MAX_DAYS = 366;

export function EventForm({ title, initial, events, editingId, parent, error, busy, onSave, onClose }: {
  title: string; initial: EventData; events: EventDoc[]; editingId?: string; parent?: EventDoc; error: string; busy: boolean;
  onSave: (data: EventData) => void; onClose: () => void;
}) {
  const [priority, setPriority] = useState<Priority>(initial.priority);
  const [repeat, setRepeat] = useState<Repeat>(initial.repeat);
  const [problem, setProblem] = useState("");
  const [multi, setMulti] = useState(Boolean(initial.endDate));
  const [when, setWhen] = useState({ date: initial.date, time: initial.time, endTime: initial.endTime ?? "", endDate: initial.endDate ?? "" });
  const clashes = clashesFor(when, events, editingId);
  // Sub-programmes that this range would leave outside it. They are kept as ordinary programmes.
  const outside = multi && editingId && when.endDate
    ? events.filter((e) => e.parentId === editingId && (e.date < when.date || e.date > when.endDate)).length : 0;

  /** Keeps the overlap warning in step with the date and time fields. */
  function track(e: React.FormEvent<HTMLFormElement>) {
    const form = new FormData(e.currentTarget);
    const text = (key: string) => String(form.get(key) ?? "");
    setWhen({ date: text("date"), time: text("time"), endTime: text("endTime"), endDate: text("endDate") });
  }

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const text = (key: string) => String(form.get(key) ?? "").trim();
    const data: EventData = {
      priority, repeat: multi ? "none" : repeat,
      date: text("date"), time: multi ? "" : text("time"), endTime: multi ? "" : text("endTime"), endDate: multi ? text("endDate") : "",
      title: text("title"), contact: text("contact"),
      phone: text("phone"), mapUrl: text("mapUrl"), until: multi || repeat === "none" ? "" : text("until"),
      ...(initial.parentId && { parentId: initial.parentId }),
    };
    if (!data.title) return setProblem("Enter a programme name.");
    if (data.endTime && data.endTime <= data.time) return setProblem("End time must be after the start time.");
    if (data.mapUrl && !/^https?:\/\//i.test(data.mapUrl)) return setProblem("The map link must start with https://");
    if (data.until && data.until < data.date) return setProblem("“Repeat until” is before the date.");
    if (multi && data.endDate! <= data.date) return setProblem("End date must be after the start date.");
    if (multi && daysBetween(data.date, data.endDate!) >= MAX_DAYS) return setProblem(`A multi-day programme can last at most ${MAX_DAYS} days.`);
    if (parent?.endDate) {
      if (data.date < parent.date || data.date > parent.endDate) return setProblem("The date must be within the programme’s dates.");
      if (data.repeat !== "none" && (!data.until || data.until > parent.endDate)) return setProblem("Set “Repeat until” on or before the programme’s last day.");
    }
    setProblem("");
    onSave(data);
  }

  return (
    <Sheet title={title} onClose={onClose}>
      <form className="flex flex-col gap-4" onSubmit={submit} onChange={track}>
        <fieldset className="flex gap-2">
          <legend className="mb-1.5 text-sm font-medium">Priority</legend>
          {(["high", "medium", "low"] as const).map((p) => (
            <button
              key={p} type="button" aria-pressed={priority === p} onClick={() => setPriority(p)}
              className={`flex-1 rounded-xl border py-2 text-sm capitalize ${priority === p ? "border-coral bg-coral/10 font-semibold text-coral" : "border-line text-muted"}`}
            >
              {p}
            </button>
          ))}
        </fieldset>
        {!parent && (
          <label className="flex items-center gap-2 text-sm font-medium">
            <input type="checkbox" checked={multi} onChange={(e) => setMulti(e.target.checked)} className="size-4 accent-coral" />
            Multi-day programme
          </label>
        )}
        <div className={multi ? "grid grid-cols-2 gap-3" : undefined}>
          <Field label={multi ? "Start date" : "Date"} name="date" type="date" required defaultValue={initial.date} min={parent?.date} max={parent?.endDate} />
          {multi && <Field label="End date" name="endDate" type="date" required defaultValue={initial.endDate ?? ""} />}
        </div>
        {!multi && (
          <div className="grid grid-cols-2 gap-3">
            <Field label="Start time" name="time" type="time" required defaultValue={initial.time} />
            <Field label="End time (optional)" name="endTime" type="time" defaultValue={initial.endTime ?? ""} />
          </div>
        )}
        {outside > 0 && (
          <p role="status" className="rounded-xl border border-amber/60 bg-amber/15 px-3 py-2.5 text-xs font-medium text-amber-ink">
            ⚠ {outside} sub-programme{outside > 1 ? "s" : ""} will be outside these dates. They are kept as ordinary programmes.
          </p>
        )}
        {clashes.length > 0 && (
          <p role="status" className="flex gap-2 rounded-xl border border-amber/60 bg-amber/15 px-3 py-2.5 text-xs font-medium text-amber-ink">
            <span aria-hidden className="font-bold">⚠</span>
            <span>
              Overlaps with {clashes.map((c) => `“${c.title}” (${timeRange(c)})`).join(", ")}. You can still save.
            </span>
          </p>
        )}
        <Field label="Programme name" name="title" required maxLength={200} defaultValue={initial.title} />
        <Field label="C/o (person)" name="contact" maxLength={100} defaultValue={initial.contact} />
        <Field label="Contact number" name="phone" type="tel" maxLength={30} defaultValue={initial.phone} />
        <Field label="Map link" name="mapUrl" inputMode="url" maxLength={500} defaultValue={initial.mapUrl} />
        {!multi && <Select label="Repeat" value={repeat} onChange={(e) => setRepeat(e.target.value as Repeat)}>
          <option value="none">Does not repeat</option>
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
          <option value="monthly">Monthly</option>
        </Select>}
        {!multi && repeat !== "none" && <Field label="Repeat until (optional)" name="until" type="date" defaultValue={initial.until} />}
        <Notice>{problem || error}</Notice>
        <Button loading={busy}>Save</Button>
      </form>
    </Sheet>
  );
}
