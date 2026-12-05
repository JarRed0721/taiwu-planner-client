"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  fetchBuildsByOwner,
  searchBuilds,
  type Build,
  type BuildSearchParams,
  type BuildSearchResult,
} from "@/app/builds/client";
import { t } from "@/app/i18n/labels";
import { formatDate } from "@/app/lib/format";
import { errorMessage } from "@/app/lib/http";
import { fetchSavedBuilds, type SavedBuild } from "@/app/saved-builds/client";
import { useAccount } from "@/app/users/AccountContext";
import type { User } from "@/app/users/client";

const PAGE_SIZE = 12;
const SORTS = ["newest", "saved", "oldest"] as const;
const RECENT_COUNT = 3;

const inputClass = "w-full rounded border border-gray-400 bg-white px-2 py-1.5";
const panel = "rounded border border-gray-300 bg-white p-4";

type SearchState = { key: string; result?: BuildSearchResult; error?: string };

export default function HomeView() {
  const { currentUser, loading } = useAccount();

  return (
    <div className="flex flex-col gap-6">
      <section className={panel}>
        <h1 className="text-2xl font-bold">{t("home.title")}</h1>
        <p className="mt-2 max-w-3xl text-gray-800">{t("home.intro")}</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link href="/builds/new" className="rounded bg-gray-900 px-4 py-2 text-white hover:bg-gray-700">
            {t("home.newBuild")}
          </Link>
          <Link href="/search/skills" className="rounded border border-gray-400 px-4 py-2 hover:bg-gray-100">
            {t("home.searchGame")}
          </Link>
        </div>
      </section>

      {!loading && currentUser && <PersonalPanel key={currentUser.id} user={currentUser} />}

      <BrowseBuilds />
    </div>
  );
}

function PersonalPanel({ user }: { user: User }) {
  const [builds, setBuilds] = useState<Build[] | null>(null);
  const [saved, setSaved] = useState<SavedBuild[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetchBuildsByOwner(user.id)
      .then((items) => active && setBuilds(items.slice(0, RECENT_COUNT)))
      .catch((e) => active && setError(errorMessage(e)));
    fetchSavedBuilds(user.id)
      .then((items) => active && setSaved(items.slice(0, RECENT_COUNT)))
      .catch((e) => active && setError(errorMessage(e)));
    return () => {
      active = false;
    };
  }, [user.id]);

  return (
    <section className={panel}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-xl font-semibold">
          {t("home.welcome")}, {user.displayName || user.username}
        </h2>
        <Link href="/profile" className="text-blue-700 underline">{t("home.viewProfile")}</Link>
      </div>
      {error && <p role="alert" className="mt-2 text-red-700">{error}</p>}
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div>
          <h3 className="font-semibold">{t("home.yourBuilds")}</h3>
          {builds === null ? (
            <p className="mt-2 text-gray-600">{t("home.loading")}</p>
          ) : builds.length === 0 ? (
            <p className="mt-2 text-gray-600">
              {t("home.noBuilds")}{" "}
              <Link href="/builds/new" className="underline">{t("home.newBuild")}</Link>
            </p>
          ) : (
            <ul className="mt-2 divide-y divide-gray-200">
              {builds.map((build) => (
                <li key={build.id}>
                  <Link
                    href={`/builds/${build.id}`}
                    className="flex items-center justify-between gap-3 py-2 hover:bg-gray-50"
                  >
                    <span className="min-w-0 truncate font-medium">{build.title}</span>
                    <span className="shrink-0 text-right text-sm text-gray-600">
                      {t("profile.updated")} {formatDate(build.updatedAt)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div>
          <h3 className="font-semibold">{t("home.yourSaved")}</h3>
          {saved === null ? (
            <p className="mt-2 text-gray-600">{t("home.loading")}</p>
          ) : saved.length === 0 ? (
            <p className="mt-2 text-gray-600">{t("home.noSaved")}</p>
          ) : (
            <ul className="mt-2 divide-y divide-gray-200">
              {saved.map((build) => (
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
                  <span className="shrink-0 text-right text-sm text-gray-600">
                    {t("profile.savedOn")} {formatDate(build.savedAt)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}

function BrowseBuilds() {
  const router = useRouter();
  const params = useSearchParams();
  const q = params.get("q") ?? "";
  const requestedSort = params.get("sort") ?? "";
  const sort = (SORTS as readonly string[]).includes(requestedSort) ? requestedSort : "newest";
  const page = Math.max(1, parseInt(params.get("page") ?? "", 10) || 1);

  const [state, setState] = useState<SearchState>({ key: "" });
  const key = JSON.stringify({ q, sort, page: String(page), limit: String(PAGE_SIZE) });

  useEffect(() => {
    let active = true;
    searchBuilds(JSON.parse(key) as BuildSearchParams)
      .then((result) => active && setState({ key, result }))
      .catch((e) => active && setState({ key, error: errorMessage(e) }));
    return () => {
      active = false;
    };
  }, [key]);

  const hrefFor = (patch: Record<string, string>, keepPage = false) => {
    const next = new URLSearchParams(params.toString());
    for (const [name, value] of Object.entries(patch)) {
      if (value) next.set(name, value);
      else next.delete(name);
    }
    if (!keepPage) next.delete("page");
    const qs = next.toString();
    return qs ? `/?${qs}` : "/";
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = String(new FormData(event.currentTarget).get("q") ?? "").trim();
    router.push(hrefFor({ q: value }), { scroll: false });
  };

  const loading = state.key !== key;
  const result = loading ? undefined : state.result;
  const error = loading ? undefined : state.error;
  const totalPages = result ? Math.max(1, Math.ceil(result.total / result.limit)) : 1;

  return (
    <section className={panel}>
      <h2 className="text-xl font-semibold">{t("home.browse")}</h2>
      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end">
        <form key={q} onSubmit={onSubmit} className="flex flex-1 items-end gap-2">
          <label htmlFor="home-q" className="flex flex-1 flex-col gap-1">
            {t("home.searchLabel")}
            <input
              id="home-q"
              name="q"
              defaultValue={q}
              maxLength={100}
              placeholder={t("home.searchPlaceholder")}
              className={inputClass}
            />
          </label>
          <button type="submit" className="rounded bg-gray-900 px-4 py-1.5 text-white hover:bg-gray-700">
            {t("search.submit")}
          </button>
        </form>
        <label htmlFor="home-sort" className="flex flex-col gap-1 sm:w-48">
          {t("home.sortLabel")}
          <select
            id="home-sort"
            value={sort}
            onChange={(event) =>
              router.push(hrefFor({ sort: event.target.value === "newest" ? "" : event.target.value }), {
                scroll: false,
              })
            }
            className={inputClass}
          >
            <option value="newest">{t("home.sortNewest")}</option>
            <option value="saved">{t("home.sortSaved")}</option>
            <option value="oldest">{t("home.sortOldest")}</option>
          </select>
        </label>
      </div>

      {loading && <p className="mt-4 text-gray-600">{t("home.loading")}</p>}
      {error && <p role="alert" className="mt-4 text-red-700">{error}</p>}

      {result && result.builds.length === 0 && (
        <p className="mt-4 text-gray-600">
          {q ? (
            <>
              {t("home.empty")}{" "}
              <Link href={hrefFor({ q: "" })} scroll={false} className="underline">{t("home.clear")}</Link>
            </>
          ) : (
            <>
              {t("home.emptyAll")}{" "}
              <Link href="/builds/new" className="underline">{t("home.newBuild")}</Link>
            </>
          )}
        </p>
      )}

      {result && result.builds.length > 0 && (
        <>
          <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {result.builds.map((build) => (
              <li key={build.id} className="flex flex-col rounded border border-gray-200 p-3 hover:bg-gray-50">
                <Link href={`/builds/${build.id}`} className="truncate text-lg font-semibold hover:underline">
                  {build.title}
                </Link>
                <p className="text-sm text-gray-600">
                  {t("profile.by")}{" "}
                  <Link href={`/profile/${build.ownerId}`} className="text-blue-700 underline">
                    {build.ownerDisplayName || build.ownerUsername}
                  </Link>
                </p>
                {build.description && (
                  <p className="mt-1 line-clamp-2 text-sm text-gray-800">{build.description}</p>
                )}
                <div className="mt-auto flex items-end justify-between gap-2 pt-2 text-sm text-gray-600">
                  <span>{t("home.created")} {formatDate(build.createdAt)}</span>
                  <span className="text-right tabular-nums">
                    {build.itemCount} {t("home.items")} · ★ {build.saveCount}
                  </span>
                </div>
              </li>
            ))}
          </ul>
          {totalPages > 1 && (
            <div className="mt-4 flex items-center justify-between gap-3">
              {page > 1 ? (
                <Link href={hrefFor({ page: String(page - 1) }, true)} scroll={false} className="rounded border border-gray-400 px-3 py-1 hover:bg-gray-100">
                  {t("search.prev")}
                </Link>
              ) : (
                <span />
              )}
              <span className="text-sm text-gray-600 tabular-nums">
                {t("search.page")} {page} / {totalPages}
              </span>
              {page < totalPages ? (
                <Link href={hrefFor({ page: String(page + 1) }, true)} scroll={false} className="rounded border border-gray-400 px-3 py-1 hover:bg-gray-100">
                  {t("search.next")}
                </Link>
              ) : (
                <span />
              )}
            </div>
          )}
        </>
      )}
    </section>
  );
}
