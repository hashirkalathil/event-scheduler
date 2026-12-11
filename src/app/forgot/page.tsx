"use client";
import { sendPasswordResetEmail } from "firebase/auth";
import Link from "next/link";
import { useState } from "react";
import { AuthShell, Button, Field, Notice } from "@/components/ui";
import { authMessage } from "@/lib/auth-errors";
import { auth } from "@/lib/firebase";
import { useBusy } from "@/lib/use-busy";

export default function Forgot() {
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, run] = useBusy();

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    try {
      await sendPasswordResetEmail(auth, String(new FormData(e.currentTarget).get("email")));
      setSent(true);
    } catch (err) {
      // Do not reveal whether an account exists.
      if ((err as { code?: string }).code === "auth/user-not-found") setSent(true);
      else setError(authMessage(err));
    }
  }

  return (
    <AuthShell title="Reset password" subtitle="We will email you a reset link">
      <form className="flex flex-col gap-4" onSubmit={(e) => run("send", () => submit(e))}>
        <Field label="Email" name="email" type="email" autoComplete="email" required />
        <Button loading={busy === "send"}>Send reset link</Button>
      </form>
      <Notice>{error}</Notice>
      <Notice tone="info">{sent && "If this email has an account, a link is on its way."}</Notice>
      <Link href="/login" className="text-center text-sm font-semibold text-coral">Back to sign in</Link>
    </AuthShell>
  );
}
