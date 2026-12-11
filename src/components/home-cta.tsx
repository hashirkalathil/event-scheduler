"use client";
import Link from "next/link";
import { useUser } from "@/lib/use-user";

/** "Sign in" for visitors, "Open my schedule" for people already signed in. */
export function HomeCta({ className }: { className: string }) {
  const user = useUser();
  return user ? (
    <Link href="/start" className={className}>Open my schedule</Link>
  ) : (
    <Link href="/login" className={className}>Sign in</Link>
  );
}
