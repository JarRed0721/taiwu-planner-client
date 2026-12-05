import { Suspense } from "react";
import HomeView from "@/app/home/HomeView";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <HomeView />
    </Suspense>
  );
}
