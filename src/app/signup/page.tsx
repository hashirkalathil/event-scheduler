"use client";
import { createUserWithEmailAndPassword, sendEmailVerification } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AuthShell, Button, Field, Notice } from "@/components/ui";
import { authMessage } from "@/lib/auth-errors";
import { auth, db } from "@/lib/firebase";
import { resizeLogo } from "@/lib/logo";

export default function Signup() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [logo, setLogo] = useState("");

  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    setError("");
    if (!file) return setLogo("");
    try {
      setLogo(await resizeLogo(file));
    } catch (err) {
      e.target.value = "";
      setLogo("");
      setError((err as Error).message);
    }
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const password = String(data.get("password"));
    if (password.length < 8) return setError("Use at least 8 characters.");
    if (password !== data.get("confirm")) return setError("Passwords do not match.");
    setBusy(true);
    try {
      const { user } = await createUserWithEmailAndPassword(auth, String(data.get("email")), password);
      // Saved on the profile now; it moves onto the schedule once the email is verified.
      if (logo) await setDoc(doc(db, "users", user.uid), { logo }).catch(() => {});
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
        <label className="flex items-center gap-3 text-sm font-medium">
          <span className="flex size-14 shrink-0 items-center justify-center overflow-clip rounded-full border border-line bg-cream text-xs text-muted">
            {/* eslint-disable-next-line @next/next/no-img-element -- a local data URL */}
            {logo ? <img src={logo} alt="Logo preview" className="size-full object-cover" /> : "Logo"}
          </span>
          <span className="flex flex-col gap-1">
            Logo <span className="text-xs font-normal text-muted">Optional. Shown as the site logo for your schedule.</span>
            <input type="file" accept="image/png,image/jpeg,image/webp" onChange={pick} className="text-xs font-normal" />
          </span>
        </label>
        <Button loading={busy}>Set password and continue</Button>
      </form>
      <Notice>{error}</Notice>
      <Link href="/login" className="text-center text-sm font-semibold text-coral">Back to sign in</Link>
    </AuthShell>
  );
}
