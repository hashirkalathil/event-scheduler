"use client";
import { AuthShell, Button } from "@/components/ui";
import { logOut } from "@/lib/log-out";
import { useBusy } from "@/lib/use-busy";
import { useUser } from "@/lib/use-user";

export default function NoAccess() {
  const user = useUser();
  const [busy, run] = useBusy();
  return (
    <AuthShell title="No access" subtitle={user?.email ?? ""}>
      <p className="text-center">This email has not been added to any schedule. Ask your admin for access, then sign in again.</p>
      <Button loading={busy === "out"} onClick={() => run("out", logOut)}>Use another account</Button>
    </AuthShell>
  );
}
