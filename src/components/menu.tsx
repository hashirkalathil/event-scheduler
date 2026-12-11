"use client";
import { useState } from "react";
import { animateOut } from "@/lib/animate-out";

export type Action = { label: string; onSelect: () => void; danger?: boolean };

const fadeAway = (el: HTMLElement | null) => el ? () => animateOut(el, { opacity: 0, scale: 0.92 }, 140) : undefined;

/** Three-dot button with its actions in a small popup beside it. */
export function Menu({ label, actions, onDark }: { label: string; actions: Action[]; onDark?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative shrink-0" onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      <button type="button" aria-label={label} aria-expanded={open} onClick={() => setOpen(!open)}
        className={`size-9 rounded-full text-xl leading-none ${onDark ? `text-paper ${open ? "bg-paper/20" : ""}` : open ? "bg-line text-ink" : "text-muted"}`}>
        ⋮
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <ul ref={fadeAway} className="animate-pop absolute right-0 top-full z-20 mt-1 min-w-40 rounded-2xl border border-line bg-paper p-1 shadow-xl">
            {actions.map((a) => (
              <li key={a.label}>
                <button type="button" onClick={() => { setOpen(false); a.onSelect(); }}
                  className={`w-full whitespace-nowrap rounded-xl px-4 py-2.5 text-left text-sm font-medium hover:bg-cream ${a.danger ? "text-danger" : "text-ink"}`}>
                  {a.label}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
