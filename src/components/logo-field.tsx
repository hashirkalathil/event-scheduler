"use client";
import { useState } from "react";
import { resizeLogo } from "@/lib/logo";

/**
 * Logo picker for a form. Reports the new value through onChange:
 * a data URL, "" when removed, or undefined while unchanged.
 */
export function LogoField({ initial, onChange }: { initial?: string; onChange: (logo: string | undefined) => void }) {
  const [logo, setLogo] = useState(initial ?? "");
  const [error, setError] = useState("");
  const set = (next: string) => {
    setLogo(next);
    onChange(next === (initial ?? "") ? undefined : next);
  };

  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError("");
    try {
      set(await resizeLogo(file));
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <div className="flex flex-col gap-1.5 text-sm font-medium">
      Logo
      <div className="flex items-center gap-3">
        <span className="flex size-14 shrink-0 items-center justify-center overflow-clip rounded-full border border-line bg-cream text-xs font-normal text-muted">
          {/* eslint-disable-next-line @next/next/no-img-element -- a small data URL */}
          {logo ? <img src={logo} alt="Logo" className="size-full object-cover" /> : "None"}
        </span>
        <label className="cursor-pointer rounded-full border border-coral px-4 py-2 font-semibold text-coral">
          {logo ? "Change" : "Upload"}
          <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={pick} />
        </label>
        {logo && <button type="button" className="px-2 font-semibold text-danger" onClick={() => set("")}>Remove</button>}
      </div>
      <span className="text-xs font-normal text-muted">Optional. Shown with the name as the site logo to everyone in this schedule.</span>
      {error && <span role="alert" className="text-xs font-normal text-danger">{error}</span>}
    </div>
  );
}
