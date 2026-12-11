import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { animateOut } from "@/lib/animate-out";
import { Brand } from "./brand";

export function Page({ title, subtitle, back, action, children }: {
  title: string; subtitle?: string; back?: string; action?: ReactNode; children: ReactNode;
}) {
  return (
    <main className="mx-auto min-h-dvh w-full max-w-2xl">
      <header className="relative overflow-clip rounded-b-[32px] bg-ink px-5 py-7 text-paper">
        <div className="absolute -right-12 -top-20 size-32 rounded-full bg-coral/40" />
        <div className="relative flex items-center justify-between gap-3">
          <div className="min-w-0">
            {back && <Link href={back} className="text-sm text-paper/70">‹ Back</Link>}
            <Brand title={title} />
            <h1 className="truncate font-serif text-2xl font-semibold">{title}</h1>
            {subtitle && <p className="truncate text-xs text-paper/70">{subtitle}</p>}
          </div>
          {action}
        </div>
      </header>
      <div className="stagger flex flex-col gap-3 p-4">{children}</div>
    </main>
  );
}

export function Card({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-paper p-4">{children}</div>;
}

/** Opens the dialog, and slides it away when React removes it. */
function openSheet(el: HTMLDialogElement | null) {
  if (!el) return;
  if (!el.open) el.showModal();
  return () => animateOut(el, { opacity: 0, translate: "0 48px" }, 200);
}

export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <dialog
      ref={openSheet}
      onClose={onClose}
      aria-label={title}
      className="m-auto mb-0 max-h-[90dvh] w-full max-w-md rounded-t-[36px] bg-paper p-5 text-ink backdrop:bg-ink/40 sm:mb-auto sm:rounded-[36px]"
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-serif text-xl font-semibold">{title}</h2>
        <button aria-label="Close" onClick={onClose} className="p-2 text-muted">✕</button>
      </div>
      <div className="stagger flex flex-col gap-4">{children}</div>
    </dialog>
  );
}

export function Select({ label, children, ...props }: { label: string } & ComponentProps<"select">) {
  return (
    <label className="flex flex-col gap-1.5 text-sm font-medium">
      {label}
      <select {...props} className="rounded-2xl border border-line bg-paper px-4 py-3 font-normal">{children}</select>
    </label>
  );
}
