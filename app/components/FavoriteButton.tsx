"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  addFavoriteItem,
  fetchFavoriteSummary,
  removeFavoriteItem,
  type FavoriteSummary,
} from "@/app/favorites/client";
import { bi } from "@/app/i18n/labels";
import { errorMessage } from "@/app/lib/http";
import { useAccount } from "@/app/users/AccountContext";

type Loaded = { key: string; summary?: FavoriteSummary };

export default function FavoriteButton({ itemId }: { itemId: string }) {
  const router = useRouter();
  const { currentUser, loading: accountLoading } = useAccount();
  const [loaded, setLoaded] = useState<Loaded>({ key: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const userId = currentUser?.id ?? 0;
  const key = `${itemId}:${userId}`;

  useEffect(() => {
    if (accountLoading) return;
    let active = true;
    fetchFavoriteSummary(itemId)
      .then((summary) => active && setLoaded({ key, summary }))
      .catch(() => active && setLoaded({ key }));
    return () => {
      active = false;
    };
  }, [itemId, key, accountLoading]);

  const summary = loaded.key === key ? loaded.summary : undefined;

  const onClick = async () => {
    if (!currentUser) {
      router.push("/login");
      return;
    }
    if (!summary) return;
    setBusy(true);
    setError("");
    try {
      if (summary.favorited) {
        await removeFavoriteItem(currentUser.id, itemId);
        setLoaded({ key, summary: { count: Math.max(0, summary.count - 1), favorited: false } });
      } else {
        await addFavoriteItem(currentUser.id, itemId);
        setLoaded({ key, summary: { count: summary.count + 1, favorited: true } });
      }
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const favorited = summary?.favorited ?? false;
  const label = favorited ? bi("Favorited", "已收藏") : bi("Favorite", "收藏");
  const hint = currentUser ? "" : bi("Log in to favorite", "登录后收藏");

  return (
    <div className="shrink-0 text-right">
      <button
        type="button"
        onClick={onClick}
        disabled={busy || accountLoading || (!!currentUser && !summary)}
        title={hint}
        aria-pressed={favorited}
        className={`rounded border px-3 py-1.5 ${
          favorited
            ? "border-yellow-600 bg-yellow-100 hover:bg-yellow-200"
            : "border-gray-400 bg-white hover:bg-gray-100"
        } disabled:opacity-60`}
      >
        {favorited ? "★" : "☆"} {label}
        {summary && <span className="ml-1 tabular-nums">· {summary.count}</span>}
      </button>
      {!currentUser && !accountLoading && <p className="mt-1 text-xs text-gray-600">{hint}</p>}
      {error && <p className="mt-1 max-w-56 text-xs text-red-700">{error}</p>}
    </div>
  );
}
