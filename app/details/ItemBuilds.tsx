"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { fetchBuildsUsingItem, type ItemBuild } from "@/app/builds/client";
import { t } from "@/app/i18n/labels";
import { formatDate } from "@/app/lib/format";
import { errorMessage } from "@/app/lib/http";

type State = { builds: ItemBuild[]; total: number } | { error: string } | null;

export default function ItemBuilds({ itemId }: { itemId: string }) {
  const [state, setState] = useState<State>(null);

  useEffect(() => {
    let active = true;
    fetchBuildsUsingItem(itemId)
      .then((data) => active && setState(data))
      .catch((e) => active && setState({ error: errorMessage(e) }));
    return () => {
      active = false;
    };
  }, [itemId]);

  return (
    <section className="mt-6">
      <h2 className="border-b border-gray-300 pb-1 text-lg font-bold">
        {t("details.usedIn")}
        {state && "total" in state && <span className="ml-1 tabular-nums">({state.total})</span>}
      </h2>
      {state === null && <p className="mt-2 text-gray-600">{t("details.usedInLoading")}</p>}
      {state && "error" in state && <p role="alert" className="mt-2 text-red-700">{state.error}</p>}
      {state && "builds" in state && state.builds.length === 0 && (
        <p className="mt-2 text-gray-600">
          {t("details.usedInNone")}{" "}
          <Link href="/builds/new" className="underline">{t("home.newBuild")}</Link>
        </p>
      )}
      {state && "builds" in state && state.builds.length > 0 && (
        <>
          <ul className="mt-2 divide-y divide-gray-200">
            {state.builds.map((build) => (
              <li key={build.id} className="flex items-center justify-between gap-3 py-2">
                <span className="min-w-0 truncate">
                  <Link href={`/builds/${build.id}`} className="font-medium hover:underline">
                    {build.title}
                  </Link>{" "}
                  <span className="text-sm text-gray-600">
                    {t("profile.by")}{" "}
                    <Link href={`/profile/${build.ownerId}`} className="text-blue-700 underline">
                      {build.ownerDisplayName || build.ownerUsername}
                    </Link>
                  </span>
                </span>
                <span className="shrink-0 text-right text-sm text-gray-600 tabular-nums">
                  ★ {build.saveCount} · {formatDate(build.updatedAt)}
                </span>
              </li>
            ))}
          </ul>
          {state.total > state.builds.length && (
            <p className="mt-1 text-sm text-gray-600">
              {t("details.usedInShowing")} {state.builds.length} / {state.total}
            </p>
          )}
        </>
      )}
    </section>
  );
}
