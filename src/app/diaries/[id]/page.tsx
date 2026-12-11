import { Suspense } from "react";
import { Loader } from "@/components/ui";
import Schedule from "./schedule";

export default function Page() {
  return (
    <Suspense fallback={<Loader />}>
      <Schedule />
    </Suspense>
  );
}
