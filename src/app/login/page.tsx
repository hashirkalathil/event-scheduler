"use client";
import { GoogleAuthProvider, signInWithEmailAndPassword, signInWithPopup } from "firebase/auth";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AuthShell, Button, Field, Notice } from "@/components/ui";
import { authMessage } from "@/lib/auth-errors";
import { auth } from "@/lib/firebase";
import { useBusy } from "@/lib/use-busy";

export default function Login() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, track] = useBusy();

  async function run(signIn: () => Promise<unknown>) {
    setError("");
    try {
      await signIn();
      router.replace("/start");
    } catch (e) {
      setError(authMessage(e));
    }
  }

  return (
    <AuthShell title="Event Scheduler" subtitle="Sign in to your schedule">
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          track("email", () => run(() => signInWithEmailAndPassword(auth, String(data.get("email")), String(data.get("password")))));
        }}
      >
        <Field label="Email" name="email" type="email" autoComplete="email" required />
        <Field label="Password" name="password" type="password" autoComplete="current-password" required />
        <Link href="/forgot" className="text-sm font-semibold text-coral">Forgot password?</Link>
        <Button loading={busy === "email"} disabled={Boolean(busy)}>Sign in</Button>
      </form>
      <Button variant="outline" loading={busy === "google"} disabled={Boolean(busy)} onClick={() => track("google", () => run(() => signInWithPopup(auth, new GoogleAuthProvider())))}>
        Sign in with Google
      </Button>
      <Notice>{error}</Notice>
      <Link href="/signup" className="text-center text-sm font-semibold text-coral">Invited? Set your password</Link>
      <Notice tone="info">Access is by invitation only.</Notice>
    </AuthShell>
  );
}
