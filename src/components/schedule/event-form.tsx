"use client";
import { useState } from "react";
import { Select, Sheet } from "@/components/page";
import { Button, Field, Notice } from "@/components/ui";
import type { EventData, Priority } from "@/lib/events";
import type { Repeat } from "@/lib/repeat";

export function EventForm({ title, initial, error, busy, onSave, onClose }: {
  title: string; initial: EventData; error: string; busy: boolean;
  onSave: (data: EventData) => void; onClose: () => void;
}) {
  const [priority, setPriority] = useState<Priority>(initial.priority);
  const [repeat, setRepeat] = useState<Repeat>(initial.repeat);
  const [problem, setProblem] = useState("");

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const text = (key: string) => String(form.get(key) ?? "").trim();
    const data: EventData = {
      priority, repeat,
      date: text("date"), time: text("time"), endTime: text("endTime"), title: text("title"), contact: text("contact"),
      phone: text("phone"), mapUrl: text("mapUrl"), until: repeat === "none" ? "" : text("until"),
    };
    if (!data.title) return setProblem("Enter a programme name.");
    if (data.endTime && data.endTime <= data.time) return setProblem("End time must be after the start time.");
    if (data.mapUrl && !/^https?:\/\//i.test(data.mapUrl)) return setProblem("The map link must start with https://");
    if (data.until && data.until < data.date) return setProblem("“Repeat until” is before the date.");
    setProblem("");
    onSave(data);
  }

  return (
    <Sheet title={title} onClose={onClose}>
      <form className="flex flex-col gap-4" onSubmit={submit}>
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
        <Field label="Date" name="date" type="date" required defaultValue={initial.date} />
        <div className="grid grid-cols-2 gap-3">
          <Field label="Start time" name="time" type="time" required defaultValue={initial.time} />
          <Field label="End time (optional)" name="endTime" type="time" defaultValue={initial.endTime ?? ""} />
        </div>
        <Field label="Programme name" name="title" required maxLength={200} defaultValue={initial.title} />
        <Field label="C/o (person)" name="contact" maxLength={100} defaultValue={initial.contact} />
        <Field label="Contact number" name="phone" type="tel" maxLength={30} defaultValue={initial.phone} />
        <Field label="Map link" name="mapUrl" inputMode="url" maxLength={500} defaultValue={initial.mapUrl} />
        <Select label="Repeat" value={repeat} onChange={(e) => setRepeat(e.target.value as Repeat)}>
          <option value="none">Does not repeat</option>
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
          <option value="monthly">Monthly</option>
        </Select>
        {repeat !== "none" && <Field label="Repeat until (optional)" name="until" type="date" defaultValue={initial.until} />}
        <Notice>{problem || error}</Notice>
        <Button loading={busy}>Save</Button>
      </form>
    </Sheet>
  );
}
