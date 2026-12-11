"use client";
import Link from "next/link";
import { useState } from "react";
import { Sheet } from "@/components/page";
import { formatDate } from "@/lib/dates";
import { Calendar } from "./calendar";
import type { EventDoc } from "@/lib/events";

export function ExportSheet({ diaryId, day, today, events, onClose }: {
  diaryId: string; day: string; today: string; events: EventDoc[]; onClose: () => void;
}) {
  const [choosing, setChoosing] = useState(false);
  const [chosen, setChosen] = useState<string[]>([day]);
  const href = (dates: string[]) => `/diaries/${diaryId}/print?dates=${[...dates].sort().join(",")}`;
  const button = "rounded-full px-6 py-3 text-center text-sm font-semibold";

  if (choosing) {
    return (
      <Calendar
        title="Choose dates" selected={day} today={today} events={events} chosen={chosen} onClose={onClose}
        onPick={(d) => setChosen((c) => (c.includes(d) ? c.filter((x) => x !== d) : [...c, d]))}
        footer={chosen.length
          ? <Link href={href(chosen)} className={`${button} bg-coral text-paper`}>Preview {chosen.length} day{chosen.length > 1 && "s"}</Link>
          : <p className="text-center text-sm text-muted">Tap one or more dates.</p>}
      />
    );
  }
  return (
    <Sheet title="Export schedule" onClose={onClose}>
      <Link href={href([day])} className={`${button} bg-coral text-paper`}>{formatDate(day, { day: "numeric", month: "long", year: "numeric" })}</Link>
      <button className={`${button} border border-coral text-coral`} onClick={() => setChoosing(true)}>Choose dates</button>
      <p className="text-center text-xs text-muted">Opens a preview. Print it or save it as PDF.</p>
    </Sheet>
  );
}
