import { Suspense } from "react";
import { Dock } from "@/components/dock";
import { Loader } from "@/components/ui";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Suspense fallback={<Loader />}>{children}</Suspense>
      <Suspense>
        <Dock />
      </Suspense>
    </>
  );
}
