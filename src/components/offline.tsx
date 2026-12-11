"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { useOnline } from "@/lib/use-online";

/** Shows the offline banner and keeps visited pages available without internet. */
export function Offline() {
  const online = useOnline();
  const path = usePathname();

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js")
      .then(() => navigator.serviceWorker.ready)
      .then((registration) => {
        // Send this page and its files, which may have loaded before the worker started.
        const files = performance.getEntriesByType("resource").map((r) => r.name).filter((n) => n.startsWith(`${location.origin}/_next/static/`));
        registration.active?.postMessage({ page: location.href, files });
      })
      .catch(() => {});
  }, [path]);

  if (online) return null;
  return <p role="status" className="animate-enter bg-amber px-4 py-2 text-center text-xs font-semibold print:hidden">Offline · viewing saved data, editing is off</p>;
}
