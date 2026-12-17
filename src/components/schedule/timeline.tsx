import { Menu } from "@/components/menu";
import { daysBetween } from "@/lib/dates";
import type { EventDoc, Priority } from "@/lib/events";
import { clashGroups } from "@/lib/overlap";

const dot = { high: "bg-coral", medium: "bg-amber", low: "bg-sage" };
const rank = { high: 0, medium: 1, low: 2 };

type Actions = { edit: (e: EventDoc) => void; duplicate: (e: EventDoc) => void; remove: (e: EventDoc) => void };
type Variant = "main" | "also" | "plain";
type Shared = { now: string; actions?: Actions; travel?: Record<string, string> };

function clock(time: string) {
  const [h, m] = time.split(":").map(Number);
  return { time: `${h % 12 || 12}:${String(m).padStart(2, "0")}`, half: h < 12 ? "AM" : "PM" };
}

/** "3:40 – 4:45 PM", or "11:30 AM – 1:00 PM" when the halves differ. */
export function timeRange(e: Pick<EventDoc, "time" | "endTime">) {
  const start = clock(e.time);
  if (!e.endTime) return `${start.time} ${start.half}`;
  const end = clock(e.endTime);
  return `${start.time}${start.half === end.half ? "" : ` ${start.half}`} – ${end.time} ${end.half}`;
}

/** Multi-day programmes running on `day`: no clock time, so they sit above the timeline. */
export function Banners({ events, day, actions }: {
  events: EventDoc[]; day: string; actions?: Actions & { addSub: (e: EventDoc) => void };
}) {
  return (
    <ul className="mb-3 flex flex-col gap-3">
      {events.map((e) => (
        <li key={e.id} className="flex items-start gap-2 rounded-3xl bg-ink p-4 text-paper">
          <div className="min-w-0 flex-1">
            <span className="text-[10px] font-bold text-paper/70">
              DAY {daysBetween(e.date, day) + 1} OF {daysBetween(e.date, e.endDate!) + 1}
            </span>
            <span className="block break-words font-serif text-lg font-semibold">{e.title}</span>
            {[e.contact, e.phone].some(Boolean) && <span className="mt-1 block text-xs font-medium text-paper/85">{[e.contact, e.phone].filter(Boolean).join(" · ")}</span>}
          </div>
          {actions && (
            <Menu label={`Actions for ${e.title}`} onDark actions={[
              { label: "Add sub-programme", onSelect: () => actions.addSub(e) },
              { label: "Edit", onSelect: () => actions.edit(e) },
              { label: "Duplicate", onSelect: () => actions.duplicate(e) },
              { label: "Delete", danger: true, onSelect: () => actions.remove(e) },
            ]} />
          )}
        </li>
      ))}
    </ul>
  );
}

/** Only web links may be opened. */
const safeUrl = (url: string) => (/^https?:\/\//i.test(url) ? url : "");

function until(from: string, to: string) {
  const minutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
  const left = minutes(to) - minutes(from);
  if (left <= 0) return "NOW";
  return left < 60 ? `NEXT · ${left} MIN` : `NEXT · ${Math.floor(left / 60)} H ${left % 60} MIN`;
}

export function Timeline({ events, now, mainId, alsoNow = [], actions, travel }: {
  events: EventDoc[]; now: string; mainId?: string; alsoNow?: string[]; actions?: Actions; travel?: Record<string, string>;
}) {
  const variant = (e: EventDoc): Variant => (e.id === mainId ? "main" : alsoNow.includes(e.id) ? "also" : "plain");
  return (
    <>
    <ol className="stagger flex flex-col gap-3">
      {clashGroups(events).map((group) => {
        if (group.length === 1) {
          const e = group[0];
          return <li key={e.id}><Row e={e} variant={variant(e)} now={now} actions={actions} travel={travel} /></li>;
        }
        const others = (e: EventDoc) => group.filter((o) => o !== e).map((o) => o.title).join(", ");
        return (
          <li key={group[0].id} aria-label={`${group.length} overlapping programmes`}>
            {/* Phones: one row each, joined by an amber bracket on the rail. */}
            <div className="flex flex-col gap-3 sm:hidden">
              {group.map((e, i) => (
                <Row key={e.id} e={e} variant={variant(e)} overlap={others(e)} bracket={i === group.length - 1 ? "last" : "mid"} now={now} actions={actions} travel={travel} />
              ))}
            </div>
            {/* Wider screens: one row, the clashing programmes side by side. */}
            <div className="hidden gap-2 sm:flex">
              <GroupTime group={group} />
              <Rail color={dot[top(group)]} bracket="last" />
              <div className={`grid min-w-0 flex-1 gap-3 ${group.length === 2 ? "grid-cols-2" : "grid-cols-3"}`}>
                {group.map((e) => <Card key={e.id} e={e} variant={variant(e)} overlap={others(e)} showTimes now={now} actions={actions} travel={travel} />)}
              </div>
            </div>
          </li>
        );
      })}
    </ol>
    {events.some((e) => travel?.[e.id]) && (
      <p className="mt-3 text-center text-[10px] text-muted">© openrouteservice.org by HeiGIT · © OpenStreetMap contributors</p>
    )}
    </>
  );
}

const top = (group: EventDoc[]): Priority => group.reduce((best, e) => (rank[e.priority] < rank[best] ? e.priority : best), group[0].priority);

function Row({ e, variant, overlap, bracket, now, actions, travel }: Shared & { e: EventDoc; variant: Variant; overlap?: string; bracket?: "mid" | "last" }) {
  const { time, half } = clock(e.time);
  const end = e.endTime ? clock(e.endTime) : undefined;
  return (
    <div className="flex gap-2">
      {/*
        One line per time. Phones shrink AM/PM and hang the dash in the margin so the two times line up.
      */}
      <div className="w-16 shrink-0 pt-3 sm:w-20">
        <p className="whitespace-nowrap text-sm font-bold">
          {time} <span className="text-[10px] font-semibold text-muted sm:text-sm sm:font-bold sm:text-ink">{half}</span>
        </p>
        {end && (
          <p className="relative mt-1 whitespace-nowrap text-xs font-semibold text-muted">
            <span className="sr-only">to </span>
            <span aria-hidden className="absolute right-full pr-0.5 sm:static sm:pr-0">–</span> {end.time}{" "}
            <span className="text-[10px] sm:text-xs">{end.half}</span>
          </p>
        )}
      </div>
      <Rail color={dot[e.priority]} bracket={bracket} />
      <Card e={e} variant={variant} overlap={overlap} now={now} actions={actions} travel={travel} />
    </div>
  );
}

function GroupTime({ group }: { group: EventDoc[] }) {
  const start = clock(group[0].time);
  const last = group.map((e) => e.endTime || e.time).sort().at(-1)!;
  const end = last > group[0].time ? clock(last) : undefined;
  return (
    <div className="w-20 shrink-0 pt-3">
      <p className="text-sm font-bold">{start.time} {start.half}</p>
      {end && <p className="mt-1 text-xs font-semibold text-muted"><span className="sr-only">to </span><span aria-hidden>–</span> {end.time} {end.half}</p>}
      <span className="mt-2 inline-block rounded-full bg-amber/20 px-2 py-0.5 text-[10px] font-bold text-amber-ink">{group.length} overlap</span>
    </div>
  );
}

function Rail({ color, bracket }: { color: string; bracket?: "mid" | "last" }) {
  const bar = bracket && `after:absolute after:top-0 after:left-1 after:w-1 after:rounded-full after:bg-amber ${bracket === "last" ? "after:bottom-0" : "after:-bottom-3"}`;
  return (
    <div className={`relative w-3 shrink-0 before:absolute before:inset-y-0 before:left-[5px] before:-bottom-3 before:w-0.5 before:bg-line ${bar || ""}`}>
      <span className={`absolute left-px top-4 z-10 size-2.5 rounded-full ${color} ${bracket ? "ring-2 ring-cream" : ""}`} />
    </div>
  );
}

function Card({ e, variant, overlap, showTimes, now, actions, travel }: Shared & { e: EventDoc; variant: Variant; overlap?: string; showTimes?: boolean }) {
  const main = variant === "main";
  const map = safeUrl(e.mapUrl);
  const meta = [e.contact, e.phone, e.repeat !== "none" && `↻ ${e.repeat}`].filter(Boolean).join(" · ");
  const label = main ? until(now, e.time) : variant === "also" ? "ALSO NOW" : "";
  const look = main ? "bg-coral text-paper" : variant === "also" ? "bg-paper ring-2 ring-inset ring-coral" : "bg-paper";
  return (
    <div className={`min-w-0 flex-1 rounded-3xl p-4 ${look}`}>
      {(label || overlap) && (
        <div className="mb-2 flex flex-wrap gap-1.5 text-[10px] font-bold">
          {label && <span className={`rounded-full px-3 py-1 ${main ? "bg-paper/20" : "bg-coral/10 text-coral"}`}>{label}</span>}
          {overlap && (
            <span className={`max-w-full truncate rounded-full px-3 py-1 ${main ? "bg-amber text-ink" : "bg-amber/20 text-amber-ink"}`}>
              <span aria-hidden>⚠ </span>Overlaps · {overlap}
            </span>
          )}
        </div>
      )}
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <span className="sr-only">{e.priority} priority. </span>
          {showTimes && <span className={`mb-1 block text-xs font-semibold ${main ? "text-paper/85" : "text-muted"}`}>{timeRange(e)}</span>}
          <span className={`block font-serif font-semibold break-words ${main ? "text-2xl" : "text-lg"}`}>{e.title}</span>
          {meta && <span className={`mt-1 block text-xs font-medium ${main ? "text-paper/85" : "text-muted"}`}>{meta}</span>}
          {travel?.[e.id] && <span className={`mt-1 block text-xs font-semibold break-words ${main ? "text-paper/85" : "text-muted"}`}><span aria-hidden>↳ </span>{travel[e.id]}</span>}
        </div>
        {actions && (
          <Menu
            label={`Actions for ${e.title}`}
            onDark={main}
            actions={[
              { label: "Edit", onSelect: () => actions.edit(e) },
              { label: "Duplicate", onSelect: () => actions.duplicate(e) },
              { label: "Delete", danger: true, onSelect: () => actions.remove(e) },
            ]}
          />
        )}
      </div>
      {(e.phone || map) && (
        <div className="mt-3 flex gap-2 text-center text-sm font-bold">
          {e.phone && <a href={`tel:${e.phone.replace(/[^\d+]/g, "")}`} className={`flex-1 rounded-full py-2 ${main ? "bg-paper text-coral" : "bg-cream"}`}>Call</a>}
          {map && <a href={map} target="_blank" rel="noopener noreferrer" className={`flex-1 rounded-full py-2 ${main ? "bg-paper/20" : "bg-cream"}`}>Directions</a>}
        </div>
      )}
    </div>
  );
}
