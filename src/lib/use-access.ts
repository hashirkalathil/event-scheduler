"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { loadAccess } from "./diaries";
import { useUser } from "./use-user";

type Loaded = { email: string; result: Awaited<ReturnType<typeof loadAccess>> };
// Kept between pages so switching does not show a loader again. Logging out reloads the app, which clears it.
let last: Loaded | undefined;

/** Signed-in, verified user with access. Redirects everyone else. */
export function useAccess() {
  const router = useRouter();
  const user = useUser();
  const [loaded, setLoaded] = useState(last);
  const [failed, setFailed] = useState("");

  useEffect(() => {
    if (user === undefined) return;
    if (!user) return router.replace("/login");
    if (!user.emailVerified) return router.replace("/verify");
    loadAccess(user.email!).then(
      (result) => {
        if (!result.diaries.length && !result.isSuper) {
          last = undefined;
          router.replace("/no-access");
        } else setLoaded((last = { email: user.email!.toLowerCase(), result }));
      },
      (error) => {
        console.error(error);
        setFailed(error?.code ?? "unknown");
      },
    );
  }, [user, router]);

  const email = user?.email?.toLowerCase() ?? "";
  // Never show what was loaded for a previously signed-in account.
  return { email, access: loaded?.email === email ? loaded.result : undefined, failed };
}
