"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button, Loader, Notice } from "@/components/ui";
import { formatDate } from "@/lib/dates";
import { eventsOn, type EventDoc } from "@/lib/events";
import { useDiary, useItems } from "@/lib/use-diary";

export default function Print() {
  const { id, diary, failed } = useDiary();
  const { items: events, error } = useItems<EventDoc>(id, "events", Boolean(diary));
  const dates = (useSearchParams().get("dates") ?? "").split(",").filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(d)));

  if (failed || error) return <Notice>Could not load. Check your connection and reload.</Notice>;
  if (!diary || !events) return <Loader />;

  return (
    <main className="mx-auto min-h-dvh max-w-3xl bg-white p-6 print:p-0">
      <div className="mb-6 flex items-center justify-between print:hidden">
        <Link href={`/diaries/${id}`} className="font-semibold text-coral">‹ Back</Link>
        <Button onClick={() => window.print()}>Print / Save PDF</Button>
      </div>
      <h1 className="font-serif text-2xl font-semibold">{diary.name}</h1>
      {dates.map((day) => {
        const list = eventsOn(events, day);
        return (
          <section key={day} className="mt-6">
            <h2 className="border-b-2 border-ink pb-1 font-bold">{formatDate(day, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</h2>
            {!list.length && <p className="py-2 text-sm text-muted">No programmes.</p>}
            <table className="w-full text-sm">
              <tbody>
                {list.map((e) => (
                  <tr key={e.id} className="break-inside-avoid border-b border-line align-top">
                    <td className="w-28 py-2 font-bold">{e.endDate ? "All day" : e.endTime ? `${e.time} – ${e.endTime}` : e.time}</td>
                    <td className="break-words py-2">
                      {e.title}
                      <span className="block text-xs text-muted">{[e.contact, e.phone].filter(Boolean).join(" · ")}</span>
                    </td>
                    <td className="w-20 py-2 text-right text-xs capitalize">{e.priority}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        );
      })}
    </main>
  );
}
