"use client";
import { createUserWithEmailAndPassword, sendEmailVerification } from "firebase/auth";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AuthShell, Button, Field, Notice } from "@/components/ui";
import { authMessage } from "@/lib/auth-errors";
import { auth } from "@/lib/firebase";

export default function Signup() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const password = String(data.get("password"));
    if (password.length < 8) return setError("Use at least 8 characters.");
    if (password !== data.get("confirm")) return setError("Passwords do not match.");
    setBusy(true);
    try {
      const { user } = await createUserWithEmailAndPassword(auth, String(data.get("email")), password);
      await sendEmailVerification(user);
      router.replace("/verify");
      setBusy(false);
    } catch (err) {
      setError(authMessage(err));
      setBusy(false);
    }
  }

  return (
    <AuthShell title="You are invited" subtitle="Use the email your admin added">
      <form className="flex flex-col gap-4" onSubmit={submit}>
        <Field label="Email" name="email" type="email" autoComplete="email" required />
        <Field label="New password" name="password" type="password" autoComplete="new-password" required />
        <Field label="Confirm password" name="confirm" type="password" autoComplete="new-password" required />
        <Button loading={busy}>Set password and continue</Button>
      </form>
      <Notice>{error}</Notice>
      <Link href="/login" className="text-center text-sm font-semibold text-coral">Back to sign in</Link>
    </AuthShell>
  );
}
