"use client";
import { sendEmailVerification } from "firebase/auth";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AuthShell, Button, Loader, Notice, Spinner } from "@/components/ui";
import { authMessage } from "@/lib/auth-errors";
import { logOut } from "@/lib/log-out";
import { useBusy } from "@/lib/use-busy";
import { useUser } from "@/lib/use-user";

export default function Verify() {
  const router = useRouter();
  const user = useUser();
  const [message, setMessage] = useState("");
  const [busy, run] = useBusy();

  useEffect(() => {
    if (user === null) router.replace("/login");
  }, [user, router]);
  if (!user) return <Loader />;

  async function check() {
    await user!.reload();
    if (!user!.emailVerified) return setMessage("Not verified yet. Open the link in your email first.");
    await user!.getIdToken(true); // refresh so the security rules see the verification
    router.replace("/start");
  }

  return (
    <AuthShell title="Check your email" subtitle={user.email ?? ""}>
      <p className="text-center">Open the verification link we sent, then continue.</p>
      <Button loading={busy === "check"} disabled={Boolean(busy)} onClick={() => run("check", check)}>I have verified</Button>
      <Button
        variant="outline"
        loading={busy === "resend"}
        disabled={Boolean(busy)}
        onClick={() => run("resend", () => sendEmailVerification(user).then(() => setMessage("Email sent."), (e) => setMessage(authMessage(e))))}
      >
        Resend email
      </Button>
      <Notice tone="info">{message}</Notice>
      <button className="flex items-center justify-center gap-2 text-sm font-semibold text-coral" disabled={Boolean(busy)} onClick={() => run("out", logOut)}>
        {busy === "out" && <Spinner />}Use another account
      </button>
    </AuthShell>
  );
}
