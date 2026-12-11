import { Menu } from "@/components/menu";
import type { EventDoc } from "@/lib/events";

const dot = { high: "bg-coral", medium: "bg-amber", low: "bg-sage" };

function clock(time: string) {
  const [h, m] = time.split(":").map(Number);
  return { time: `${h % 12 || 12}:${String(m).padStart(2, "0")}`, half: h < 12 ? "AM" : "PM" };
}

/** Only web links may be opened. */
const safeUrl = (url: string) => (/^https?:\/\//i.test(url) ? url : "");

function until(from: string, to: string) {
  const minutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
  const left = minutes(to) - minutes(from);
  if (left <= 0) return "NOW";
  return left < 60 ? `NEXT · ${left} MIN` : `NEXT · ${Math.floor(left / 60)} H ${left % 60} MIN`;
}

export function Timeline({ events, nextId, now, actions }: {
  events: EventDoc[]; nextId?: string; now: string;
  actions?: { edit: (e: EventDoc) => void; duplicate: (e: EventDoc) => void; remove: (e: EventDoc) => void };
}) {
  return (
    <ol className="stagger flex flex-col gap-3">
      {events.map((e) => {
        const next = e.id === nextId;
        const { time, half } = clock(e.time);
        const end = e.endTime ? clock(e.endTime) : undefined;
        const map = safeUrl(e.mapUrl);
        const meta = [e.contact, e.phone, e.repeat !== "none" && `↻ ${e.repeat}`].filter(Boolean).join(" · ");
        const heading = (
          <>
            <span className="sr-only">{e.priority} priority. </span>
            <span className={`block font-serif font-semibold break-words ${next ? "text-2xl" : "text-lg"}`}>{e.title}</span>
            {meta && <span className={`mt-1 block text-xs font-medium ${next ? "text-paper/85" : "text-muted"}`}>{meta}</span>}
          </>
        );
        return (
          <li key={e.id} className="flex gap-2">
            {/* Phones stack AM/PM under the time; wider screens keep each time on one line. */}
            <div className="w-12 shrink-0 pt-3 sm:w-20">
              <p className="text-sm font-bold">
                {time} <span className="block text-[10px] font-semibold text-muted sm:inline sm:text-sm sm:font-bold sm:text-ink">{half}</span>
              </p>
              {end && (
                <p className="mt-1 text-xs font-semibold text-muted">
                  <span className="sr-only">to </span><span aria-hidden>–</span> {end.time}{" "}
                  <span className="block text-[10px] sm:inline sm:text-xs">{end.half}</span>
                </p>
              )}
            </div>
            <div className="relative w-3 shrink-0 before:absolute before:inset-y-0 before:left-[5px] before:-bottom-3 before:w-0.5 before:bg-line">
              <span className={`absolute left-px top-4 size-2.5 rounded-full ${dot[e.priority]}`} />
            </div>
            <div className={`min-w-0 flex-1 rounded-3xl p-4 ${next ? "bg-coral text-paper" : "bg-paper"}`}>
              {next && <span className="mb-2 inline-block rounded-full bg-paper/20 px-3 py-1 text-[10px] font-bold">{until(now, e.time)}</span>}
              <div className="flex items-start gap-2">
                <div className="min-w-0 flex-1">{heading}</div>
                {actions && (
                  <Menu
                    label={`Actions for ${e.title}`}
                    onDark={next}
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
                  {e.phone && <a href={`tel:${e.phone.replace(/[^\d+]/g, "")}`} className={`flex-1 rounded-full py-2 ${next ? "bg-paper text-coral" : "bg-cream"}`}>Call</a>}
                  {map && <a href={map} target="_blank" rel="noopener noreferrer" className={`flex-1 rounded-full py-2 ${next ? "bg-paper/20" : "bg-cream"}`}>Directions</a>}
                </div>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
