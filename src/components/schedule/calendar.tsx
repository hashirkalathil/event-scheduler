"use client";
import { useState } from "react";
import { Sheet } from "@/components/page";
import { Button } from "@/components/ui";
import { addDays, formatDate, weekday } from "@/lib/dates";
import { eventsOn, type EventDoc } from "@/lib/events";

export function Calendar({ selected, today, events, onPick, onClose, title = "Select date", chosen, footer }: {
  selected: string; today: string; events: EventDoc[]; onPick: (day: string) => void; onClose: () => void;
  title?: string; chosen?: string[]; footer?: React.ReactNode;
}) {
  const [month, setMonth] = useState(`${selected.slice(0, 7)}-01`);
  const shift = (days: number) => setMonth(`${addDays(month, days).slice(0, 7)}-01`);
  const length = Number(addDays(`${addDays(month, 31).slice(0, 7)}-01`, -1).slice(8));

  return (
    <Sheet title={title} onClose={onClose}>
      <div className="flex items-center justify-between">
        <button aria-label="Previous month" className="px-4 py-2" onClick={() => shift(-1)}>‹</button>
        <span className="font-semibold">{formatDate(month, { month: "long", year: "numeric" })}</span>
        <button aria-label="Next month" className="px-4 py-2" onClick={() => shift(31)}>›</button>
      </div>
      <div key={month} className="grid animate-enter grid-cols-7 gap-1 text-center text-sm">
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => <span key={i} className="text-xs font-bold text-muted">{d}</span>)}
        {Array.from({ length: weekday(month) }, (_, i) => <span key={`blank${i}`} />)}
        {Array.from({ length }, (_, i) => {
          const day = addDays(month, i);
          return (
            <button
              key={day} onClick={() => onPick(day)} aria-pressed={chosen?.includes(day)} aria-label={formatDate(day, { dateStyle: "full" })}
              className={`flex h-11 flex-col items-center justify-center rounded-xl ${(chosen ? chosen.includes(day) : day === selected) ? "bg-ink text-paper" : day === today ? "border border-coral" : ""}`}
            >
              {i + 1}
              <span className={`size-1 rounded-full ${eventsOn(events, day).length ? "bg-coral" : ""}`} />
            </button>
          );
        })}
      </div>
      {footer ?? <Button variant="outline" onClick={() => onPick(today)}>Go to today</Button>}
    </Sheet>
  );
}
