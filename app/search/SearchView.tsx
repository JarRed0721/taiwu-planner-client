"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import ItemIcon from "@/app/components/ItemIcon";
import {
  fetchGameMeta,
  searchGame,
  type GameItemSummary,
  type GameMeta,
  type GameSearchParams,
  type GameSearchResult,
} from "@/app/game/client";
import {
  sectLabel,
  skillTypeLabel,
  slotLabel,
  weaponTypeLabel,
  elementLabel,
} from "@/app/i18n/gameTerms";
import { t } from "@/app/i18n/labels";
import { errorMessage } from "@/app/lib/http";

type Mode = "skills" | "equipment";

const EQUIPMENT_KINDS = ["weapon", "armor", "accessory"] as const;
const PAGE_SIZE = 20;
const FILTER_KEYS = ["sect", "type", "grade", "slot"] as const;

const inputClass = "w-full rounded border border-gray-400 bg-white px-2 py-1.5";

type SearchState = {
  key: string;
  result?: GameSearchResult;
  error?: string;
};

export default function SearchView({ mode }: { mode: Mode }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const get = (name: string) => params.get(name) ?? "";
  const requestedKind = get("kind");
  const kind =
    mode === "skills"
      ? "skill"
      : (EQUIPMENT_KINDS as readonly string[]).includes(requestedKind)
        ? requestedKind
        : "weapon";
  const criteria = get("criteria");
  const page = Math.max(1, parseInt(get("page"), 10) || 1);

  const [meta, setMeta] = useState<GameMeta | null>(null);
  const [retry, setRetry] = useState(0);
  const [state, setState] = useState<SearchState>({ key: "" });

  const query = {
    criteria,
    kind,
    sect: mode === "skills" ? get("sect") : "",
    type: get("type"),
    grade: get("grade"),
    slot: kind === "armor" ? get("slot") : "",
    page: String(page),
    limit: String(PAGE_SIZE),
  };
  const key = JSON.stringify({ query, retry });

  useEffect(() => {
    let active = true;
    fetchGameMeta()
      .then((data) => active && setMeta(data))
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    const { query: request } = JSON.parse(key) as { query: GameSearchParams };
    searchGame(request)
      .then((result) => active && setState({ key, result }))
      .catch((error) => active && setState({ key, error: errorMessage(error) }));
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
    return qs ? `${pathname}?${qs}` : pathname;
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = String(new FormData(event.currentTarget).get("criteria") ?? "").trim();
    router.push(hrefFor({ criteria: value }));
  };

  const onFilter = (name: string, value: string) => router.push(hrefFor({ [name]: value }));

  const loading = state.key !== key;
  const result = loading ? undefined : state.result;
  const error = loading ? undefined : state.error;
  const totalPages = result ? Math.max(1, Math.ceil(result.total / result.limit)) : 1;
  const firstShown = result && result.total > 0 ? (result.page - 1) * result.limit + 1 : 0;
  const lastShown = result ? Math.min(result.total, result.page * result.limit) : 0;
  const hasFilters = FILTER_KEYS.some((name) => get(name)) || criteria;

  const gradeOptions = meta?.grades ?? [];

  const select = (
    name: string,
    label: string,
    options: { value: string; text: string }[],
  ) => (
    <label className="flex flex-col gap-1" htmlFor={`filter-${name}`}>
      {label}
      <select
        id={`filter-${name}`}
        value={get(name)}
        onChange={(event) => onFilter(name, event.target.value)}
        className={inputClass}
      >
        <option value="">{t("search.any")}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.text}
          </option>
        ))}
      </select>
    </label>
  );

  const gradeSelect = select(
    "grade",
    t("search.grade"),
    gradeOptions.map((g) => ({ value: String(g.grade), text: `${g.grade} · ${g.label}` })),
  );

  const tabClass = (active: boolean) =>
    `rounded-t border border-b-0 px-4 py-2 ${
      active ? "border-gray-400 bg-white font-bold" : "border-transparent text-gray-600 hover:underline"
    }`;
  const subTabClass = (active: boolean) =>
    `rounded-full border px-3 py-1 ${
      active ? "border-gray-700 bg-gray-800 text-white" : "border-gray-400 hover:bg-gray-100"
    }`;

  return (
    <div>
      <h1 className="text-2xl font-bold">{t("nav.search")}</h1>

      <div className="mt-4 flex gap-1 border-b border-gray-400">
        <Link href="/search/skills" className={tabClass(mode === "skills")}>
          {t("search.skills")}
        </Link>
        <Link href="/search/equipment" className={tabClass(mode === "equipment")}>
          {t("search.equipment")}
        </Link>
      </div>

      {mode === "equipment" && (
        <div className="mt-3 flex flex-wrap gap-2">
          {EQUIPMENT_KINDS.map((option) => (
            <Link
              key={option}
              href={hrefFor({ kind: option, type: "", slot: "" })}
              className={subTabClass(kind === option)}
            >
              {t(option === "weapon" ? "search.weapons" : option === "armor" ? "search.armor" : "search.accessories")}
            </Link>
          ))}
        </div>
      )}

      <form key={criteria} onSubmit={onSubmit} className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
        <label className="flex flex-1 flex-col gap-1" htmlFor="criteria">
          {t("search.nameLabel")}
          <input
            id="criteria"
            name="criteria"
            type="search"
            defaultValue={criteria}
            placeholder={t("search.namePlaceholder")}
            className={inputClass}
          />
        </label>
        <button type="submit" className="rounded bg-gray-800 px-4 py-1.5 text-white hover:bg-gray-700">
          {t("search.submit")}
        </button>
      </form>

      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-4">
        {mode === "skills" && (
          <>
            {select(
              "sect",
              t("search.sect"),
              (meta?.sects ?? []).map((value) => ({ value, text: sectLabel(value) })),
            )}
            {select(
              "type",
              t("search.type"),
              (meta?.skillTypes ?? []).map((value) => ({ value, text: skillTypeLabel(value) })),
            )}
            {gradeSelect}
          </>
        )}
        {mode === "equipment" && (
          <>
            {kind === "weapon" &&
              select(
                "type",
                t("search.type"),
                (meta?.weaponTypes ?? []).map((value) => ({ value, text: weaponTypeLabel(value) })),
              )}
            {kind === "armor" &&
              select(
                "slot",
                t("search.slot"),
                (meta?.armorSlots ?? []).map((value) => ({ value, text: slotLabel(value) })),
              )}
            {gradeSelect}
          </>
        )}
      </div>

      {hasFilters && (
        <p className="mt-3">
          <Link
            href={hrefFor({ criteria: "", sect: "", type: "", grade: "", slot: "" })}
            className="text-blue-700 underline"
          >
            {t("search.reset")}
          </Link>
        </p>
      )}

      <div className="mt-5" aria-live="polite">
        {loading && <p className="text-gray-600">{t("search.loading")}</p>}

        {error && (
          <div className="rounded border border-red-300 bg-red-50 p-3 text-red-800">
            <p>{error}</p>
            <button
              type="button"
              onClick={() => setRetry((count) => count + 1)}
              className="mt-2 rounded border border-red-400 px-3 py-1 hover:bg-red-100"
            >
              {t("search.retry")}
            </button>
          </div>
        )}

        {result && (
          <>
            <p className="flex justify-between gap-4 text-sm text-gray-700">
              <span>
                {result.total} {t("search.results")}
              </span>
              {result.total > 0 && (
                <span className="text-right">
                  {t("search.showing")} {firstShown}–{lastShown} {t("search.of")} {result.total}
                </span>
              )}
            </p>

            {result.items.length === 0 ? (
              <p className="mt-3 rounded border border-gray-300 bg-gray-50 p-3">{t("search.empty")}</p>
            ) : (
              <ul className="mt-2 divide-y divide-gray-200 rounded border border-gray-300 bg-white">
                {result.items.map((item) => (
                  <ResultRow key={item.id} item={item} />
                ))}
              </ul>
            )}

            {totalPages > 1 && (
              <nav className="mt-4 flex items-center justify-between gap-3">
                {result.page > 1 ? (
                  <Link
                    href={hrefFor({ page: String(result.page - 1) }, true)}
                    className="rounded border border-gray-400 px-3 py-1 hover:bg-gray-100"
                  >
                    ◀ {t("search.prev")}
                  </Link>
                ) : (
                  <span />
                )}
                <span className="text-sm text-gray-700">
                  {t("search.page")} {result.page} / {totalPages}
                </span>
                {result.page < totalPages ? (
                  <Link
                    href={hrefFor({ page: String(result.page + 1) }, true)}
                    className="rounded border border-gray-400 px-3 py-1 hover:bg-gray-100"
                  >
                    {t("search.next")} ▶
                  </Link>
                ) : (
                  <span />
                )}
              </nav>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function ResultRow({ item }: { item: GameItemSummary }) {
  const details: string[] = [];
  if (item.kind === "skill") {
    if (item.sect) details.push(sectLabel(item.sect));
    if (item.type) details.push(skillTypeLabel(item.type));
    if (item.fiveElements) details.push(elementLabel(item.fiveElements));
  } else if (item.kind === "weapon") {
    if (item.weaponType) details.push(weaponTypeLabel(item.weaponType));
    if (item.subtype && item.subtype !== item.weaponType) details.push(item.subtype);
  } else if (item.kind === "armor") {
    if (item.slot) details.push(slotLabel(item.slot));
    if (item.subtype) details.push(item.subtype);
  }

  return (
    <li>
      <Link href={`/details/${item.id}`} className="flex items-center gap-3 p-3 hover:bg-gray-50">
        {item.kind === "skill" && (
          <ItemIcon itemId={item.id} name={item.name} element={item.fiveElements} size={44} />
        )}
        <span className="min-w-0 flex-1">
          <span className="block font-bold">{item.name}</span>
          {details.length > 0 && (
            <span className="block text-sm text-gray-600">{details.join(" · ")}</span>
          )}
        </span>
        <span className="shrink-0 text-right text-sm">{item.gradeLabel}</span>
      </Link>
    </li>
  );
}
