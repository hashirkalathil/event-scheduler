import type { ComponentProps, ReactNode } from "react";

export function AuthShell({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <main className="mx-auto min-h-dvh w-full max-w-md">
      <header className="relative overflow-clip rounded-b-[36px] bg-ink px-6 py-14 text-center">
        <div className="absolute -right-16 -top-24 size-56 rounded-full bg-coral/90" />
        <div className="absolute -right-12 top-12 size-28 rounded-full bg-amber/90" />
        <h1 className="relative font-serif text-3xl font-semibold text-paper">{title}</h1>
        {subtitle && <p className="relative mt-2 text-sm font-medium text-amber">{subtitle}</p>}
      </header>
      <div className="stagger flex flex-col gap-4 p-6">{children}</div>
    </main>
  );
}

export function Field({ label, ...props }: { label: string } & ComponentProps<"input">) {
  return (
    <label className="flex flex-col gap-1.5 text-sm font-medium">
      {label}
      <input {...props} className="rounded-2xl border border-line bg-paper px-4 py-3 font-normal outline-none focus:border-coral" />
    </label>
  );
}

export function Spinner({ className = "size-4" }: { className?: string }) {
  return <span aria-hidden className={`inline-block shrink-0 animate-spin rounded-full border-2 border-current border-r-transparent ${className}`} />;
}

/** Placeholder while a screen or list is loading. */
export function Loader({ className = "min-h-[50dvh]" }: { className?: string }) {
  return (
    <div role="status" className={`flex animate-enter items-center justify-center text-coral ${className}`}>
      <Spinner className="size-10" />
      <span className="sr-only">Loading…</span>
    </div>
  );
}

export function Button({ variant = "primary", loading, disabled, children, ...props }: { variant?: "primary" | "outline"; loading?: boolean } & ComponentProps<"button">) {
  const look = variant === "primary" ? "bg-coral text-paper" : "border border-coral bg-paper text-coral";
  return (
    <button {...props} disabled={disabled || loading} aria-busy={loading}
      className={`flex h-12 items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold disabled:opacity-50 ${look}`}>
      {loading && <Spinner />}
      {children}
    </button>
  );
}

export function Notice({ children, tone = "error" }: { children?: ReactNode; tone?: "error" | "info" }) {
  if (!children) return null;
  return <p role="alert" className={`animate-enter text-center text-sm ${tone === "error" ? "text-danger" : "text-muted"}`}>{children}</p>;
}
