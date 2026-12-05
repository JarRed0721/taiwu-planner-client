"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { t } from "@/app/i18n/labels";
import { errorMessage } from "@/app/lib/http";
import {
  addSavedBuild,
  fetchSaveSummary,
  removeSavedBuild,
  type SaveSummary,
} from "@/app/saved-builds/client";
import { useAccount } from "@/app/users/AccountContext";

type Loaded = { key: string; summary?: SaveSummary };

export default function SaveBuildButton({ buildId, ownerId }: { buildId: number; ownerId: number }) {
  const router = useRouter();
  const { currentUser, loading: accountLoading } = useAccount();
  const [loaded, setLoaded] = useState<Loaded>({ key: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const userId = currentUser?.id ?? 0;
  const key = `${buildId}:${userId}`;
  const isOwner = currentUser?.id === ownerId;

  useEffect(() => {
    if (accountLoading) return;
    let active = true;
    fetchSaveSummary(buildId)
      .then((summary) => active && setLoaded({ key, summary }))
      .catch(() => active && setLoaded({ key }));
    return () => {
      active = false;
    };
  }, [buildId, key, accountLoading]);

  const summary = loaded.key === key ? loaded.summary : undefined;

  if (isOwner) {
    return (
      <p className="text-sm text-gray-700">
        ★ {t("saved.savedBy")} <span className="tabular-nums">{summary?.count ?? "…"}</span>
      </p>
    );
  }

  const onClick = async () => {
    if (!currentUser) {
      router.push(`/login?next=/builds/${buildId}`);
      return;
    }
    if (!summary) return;
    setBusy(true);
    setError("");
    try {
      if (summary.saved) {
        await removeSavedBuild(currentUser.id, buildId);
        setLoaded({ key, summary: { count: Math.max(0, summary.count - 1), saved: false } });
      } else {
        await addSavedBuild(currentUser.id, buildId);
        setLoaded({ key, summary: { count: summary.count + 1, saved: true } });
      }
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const saved = summary?.saved ?? false;

  return (
    <div>
      <button
        type="button"
        onClick={onClick}
        disabled={busy || accountLoading || (!!currentUser && !summary)}
        aria-pressed={saved}
        className={`rounded border px-3 py-1 text-sm ${
          saved
            ? "border-yellow-600 bg-yellow-100 hover:bg-yellow-200"
            : "border-gray-400 bg-white hover:bg-gray-100"
        } disabled:opacity-60`}
      >
        {saved ? "★" : "☆"} {saved ? t("saved.saved") : t("saved.save")}
        {summary && <span className="ml-1 tabular-nums">· {summary.count}</span>}
      </button>
      {!currentUser && !accountLoading && (
        <p className="mt-1 text-xs text-gray-600">{t("saved.loginHint")}</p>
      )}
      {error && <p role="alert" className="mt-1 text-xs text-red-700">{error}</p>}
    </div>
  );
}
