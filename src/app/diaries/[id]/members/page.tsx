import { Suspense } from "react";
import { Loader } from "@/components/ui";
import Members from "./members";

export default function Page() {
  return (
    <Suspense fallback={<Loader />}>
      <Members />
    </Suspense>
  );
}
