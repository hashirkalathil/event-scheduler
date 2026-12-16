"use client";
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { useAccess } from "@/lib/use-access";

type Actions = { addLabel?: string; onAdd?: () => void; onActive?: () => void };

let current: Actions = {};
const listeners = new Set<() => void>();
const publish = (next: Actions) => {
  current = next;
  listeners.forEach((l) => l());
};
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};


/** A page renders this to say what the footer's + button and active tab do. */
export function DockActions(actions: Actions) {
  useEffect(() => {
    publish(actions);
    return () => publish({});
  });
  return null;
}

/** Footer tabs. Lives in the diary layout, so it stays put while pages change. */
export function Dock() {
  const { id } = useParams<{ id: string }>();
  const path = usePathname();
  const diary = useAccess().access?.diaries.find((d) => d.id === id);
  const { addLabel, onAdd, onActive } = useSyncExternalStore(subscribe, () => current, () => current);
  if (!diary || path.endsWith("/print")) return null;

  const base = `/diaries/${diary.id}`;
  const tabs = [
    { label: "Today", href: base },
    { label: "To-Do", href: `${base}/todo` },
    ...(diary.role === "viewer" ? [] : [{ label: "Notes", href: `${base}/notes` }]),
    ...(diary.role === "admin" ? [{ label: "Members", href: `${base}/members` }] : []),
  ];
  const index = tabs.findIndex((t) => t.href === path);
  return (
    <nav className="fixed inset-x-0 bottom-0 mx-auto flex max-w-md items-center gap-2 p-4 print:hidden">
      <div className="flex-1 rounded-full bg-ink p-2 text-center text-xs font-semibold text-paper/70">
        <div className="relative flex">
          {index >= 0 && (
            <span aria-hidden className="absolute inset-y-0 left-0 rounded-full bg-paper transition-transform duration-300 ease-out"
              style={{ width: `${100 / tabs.length}%`, transform: `translateX(${index * 100}%)` }} />
          )}
        {tabs.map((t) => {
          const active = t.href === path;
          return (
            <Link
              key={t.label} href={t.href} onClick={active ? onActive : undefined}
              aria-current={active ? "page" : undefined}
              className={`relative flex-1 rounded-full py-3 ${active ? "text-ink" : ""}`}
            >
              {t.label}
            </Link>
          );
        })}
        </div>
      </div>
      {/* Always there for people who can add, so the tabs never change width. */}
      {diary.role !== "viewer" && (
        <button aria-label={addLabel ?? "Add"} disabled={!onAdd} onClick={onAdd}
          className="size-16 shrink-0 rounded-full bg-coral text-3xl text-paper shadow-lg disabled:opacity-50">+</button>
      )}
    </nav>
  );
}
