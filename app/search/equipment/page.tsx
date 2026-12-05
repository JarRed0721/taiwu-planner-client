import { Suspense } from "react";
import SearchView from "@/app/search/SearchView";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <SearchView mode="equipment" />
    </Suspense>
  );
}
