"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import ItemIcon from "@/app/components/ItemIcon";
import {
  equipmentKind,
  equipmentSlotLabel,
  rowLabel,
  toKnown,
  type KnownItem,
} from "@/app/builds/plannerLabels";
import { isPlayerSkill, type EquipmentSlot } from "@/app/builds/plannerModel";
import { fetchFavoriteItems, type FavoriteItem } from "@/app/favorites/client";
import {
  fetchGameItem,
  fetchGameMeta,
  searchGame,
  type GameItem,
  type GameItemSummary,
  type GameMeta,
  type GameSearchParams,
  type GameSearchResult,
} from "@/app/game/client";
import { skillSlotInfo, type SkillRow } from "@/app/game/skillSlots";
import { sectLabel, skillTypeLabel, weaponTypeLabel } from "@/app/i18n/gameTerms";
import { t } from "@/app/i18n/labels";
import { errorMessage } from "@/app/lib/http";
import { useAccount } from "@/app/users/AccountContext";

export type PickerTarget =
  | { kind: "skill"; row: SkillRow }
  | { kind: "equipment"; slot: EquipmentSlot };

type Props = {
  target: PickerTarget;
  remaining: number;
  taken: string[];
  candidateCache: Partial<Record<SkillRow, GameItemSummary[]>>;
  onCache: (row: SkillRow, items: GameItemSummary[]) => void;
  onPick: (item: KnownItem) => void;
  onClose: () => void;
};

const SKILL_QUERY: Record<SkillRow, GameSearchParams> = {
  neigong: { type: "内功" },
  annihilation: { category: "attack" },
  nimble: { type: "身法" },
  protection: { type: "绝技" },
  acumen: { type: "绝技" },
};

const PAGE_SIZE = 10;
const inputClass = "w-full rounded border border-gray-400 bg-white px-2 py-1.5";

const loadAllSkills = async (row: SkillRow): Promise<GameItemSummary[]> => {
  const base: GameSearchParams = { ...SKILL_QUERY[row], kind: "skill", limit: "100" };
  const first = await searchGame({ ...base, page: "1" });
  const pages = Math.ceil(first.total / first.limit);
  const rest = await Promise.all(
    Array.from({ length: Math.max(0, pages - 1) }, (_, index) =>
      searchGame({ ...base, page: String(index + 2) }),
    ),
  );
  return [first, ...rest].flatMap((result) => result.items);
};

function Shell({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="flex max-h-[88vh] w-full max-w-2xl flex-col rounded bg-white p-4 shadow-lg"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded border border-gray-400 px-3 py-1 hover:bg-gray-100"
          >
            {t("planner.close")}
          </button>
        </div>
        <div className="mt-3 flex min-h-0 flex-1 flex-col">{children}</div>
      </div>
    </div>
  );
}

function Field({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <label htmlFor={id} className="flex flex-col gap-1 text-sm">
      {label}
      {children}
    </label>
  );
}

function FavoritesToggle({
  checked,
  onChange,
  loggedIn,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  loggedIn: boolean;
}) {
  return (
    <div className="flex flex-col justify-end gap-1 text-sm">
      <label htmlFor="picker-favorites" className="flex items-center gap-2">
        <input
          id="picker-favorites"
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
        />
        {t("planner.favoritesOnly")}
      </label>
      {checked && !loggedIn && <span className="text-red-700">{t("planner.loginForFavorites")}</span>}
    </div>
  );
}

function PickerPager({
  page,
  pages,
  onPage,
}: {
  page: number;
  pages: number;
  onPage: (page: number) => void;
}) {
  if (pages <= 1) return null;
  return (
    <div className="mt-3 flex items-center justify-between gap-3 text-sm">
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onPage(page - 1)}
        className="rounded border border-gray-400 px-3 py-1 hover:bg-gray-100 disabled:opacity-40"
      >
        ◀ {t("search.prev")}
      </button>
      <span className="tabular-nums">
        {t("search.page")} {page} / {pages}
      </span>
      <button
        type="button"
        disabled={page >= pages}
        onClick={() => onPage(page + 1)}
        className="rounded border border-gray-400 px-3 py-1 hover:bg-gray-100 disabled:opacity-40"
      >
        {t("search.next")} ▶
      </button>
    </div>
  );
}

function ResultRow({
  item,
  disabledReason,
  onPick,
}: {
  item: GameItemSummary;
  disabledReason: string;
  onPick: () => void;
}) {
  const info = item.kind === "skill" ? skillSlotInfo(item.id) : null;
  const details: string[] = [];
  if (item.kind === "skill") {
    if (item.sect) details.push(sectLabel(item.sect));
    if (item.type) details.push(skillTypeLabel(item.type));
  } else if (item.kind === "weapon" && item.weaponType) {
    details.push(weaponTypeLabel(item.weaponType));
  } else if (item.subtype) {
    details.push(item.subtype);
  }

  return (
    <li>
      <button
        type="button"
        disabled={Boolean(disabledReason)}
        onClick={onPick}
        className="flex w-full items-center gap-3 p-2 text-left hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {item.kind === "skill" && (
          <ItemIcon itemId={item.id} name={item.name} element={item.fiveElements} size={40} />
        )}
        <span className="min-w-0 flex-1">
          <span className="block font-bold">{item.name}</span>
          <span className="block text-sm text-gray-600">{details.join(" · ")}</span>
          {disabledReason && <span className="block text-sm text-red-700">{disabledReason}</span>}
        </span>
        <span className="shrink-0 text-right text-sm">
          {item.gradeLabel}
          {info && (
            <span className="block text-xs text-gray-600">
              {t("planner.cost")} {info.cost}
            </span>
          )}
        </span>
      </button>
    </li>
  );
}

function useFavorites(enabled: boolean) {
  const { currentUser } = useAccount();
  const [favorites, setFavorites] = useState<FavoriteItem[] | null>(null);

  useEffect(() => {
    if (!enabled || !currentUser) return;
    let active = true;
    fetchFavoriteItems(currentUser.id)
      .then((list) => active && setFavorites(list))
      .catch(() => active && setFavorites([]));
    return () => {
      active = false;
    };
  }, [enabled, currentUser]);

  return { loggedIn: Boolean(currentUser), favorites: currentUser ? favorites : null };
}

function SkillPicker({ target, remaining, taken, candidateCache, onCache, onPick }: Props & {
  target: { kind: "skill"; row: SkillRow };
}) {
  const row = target.row;
  const cached = candidateCache[row];
  const [loadError, setLoadError] = useState("");
  const [criteria, setCriteria] = useState("");
  const [sect, setSect] = useState("");
  const [type, setType] = useState("");
  const [grade, setGrade] = useState("");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [page, setPage] = useState(1);
  const { loggedIn, favorites } = useFavorites(favoritesOnly);

  useEffect(() => {
    if (cached) return;
    let active = true;
    loadAllSkills(row)
      .then((items) => active && onCache(row, items))
      .catch((error) => active && setLoadError(errorMessage(error)));
    return () => {
      active = false;
    };
  }, [row, cached, onCache]);

  const candidates = useMemo(
    () =>
      (cached ?? []).filter((item) => {
        const info = skillSlotInfo(item.id);
        return info && info.row === row && !info.bossOnly && isPlayerSkill(item);
      }),
    [cached, row],
  );

  const sects = useMemo(() => [...new Set(candidates.map((i) => i.sect).filter(Boolean))] as string[], [candidates]);
  const types = useMemo(() => [...new Set(candidates.map((i) => i.type).filter(Boolean))] as string[], [candidates]);
  const grades = useMemo(() => {
    const map = new Map<number, string>();
    candidates.forEach((i) => {
      if (typeof i.grade === "number" && i.gradeLabel) map.set(i.grade, i.gradeLabel);
    });
    return [...map.entries()].sort((a, b) => b[0] - a[0]);
  }, [candidates]);

  const favoriteIds = new Set((favorites ?? []).map((f) => f.itemRef));
  const needle = criteria.trim();
  const filtered = candidates.filter(
    (item) =>
      (!needle || item.name.includes(needle)) &&
      (!sect || item.sect === sect) &&
      (!type || item.type === type) &&
      (!grade || String(item.grade) === grade) &&
      (!favoritesOnly || favoriteIds.has(item.id)),
  );
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const shown = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const reasonFor = (item: GameItemSummary) => {
    if (taken.includes(item.id)) return t("planner.added");
    const cost = skillSlotInfo(item.id)?.cost ?? 1;
    if (cost > remaining) return `${t("planner.noRoom")}: ${t("planner.needs")} ${cost}, ${remaining} ${t("planner.left")}`;
    return "";
  };

  const reset = (setter: (value: string) => void) => (value: string) => {
    setter(value);
    setPage(1);
  };

  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field id="picker-name" label={t("search.nameLabel")}>
          <input
            id="picker-name"
            type="search"
            value={criteria}
            onChange={(event) => reset(setCriteria)(event.target.value)}
            placeholder={t("search.namePlaceholder")}
            className={inputClass}
            autoFocus
          />
        </Field>
        <Field id="picker-sect" label={t("search.sect")}>
          <select
            id="picker-sect"
            value={sect}
            onChange={(event) => reset(setSect)(event.target.value)}
            className={inputClass}
          >
            <option value="">{t("search.any")}</option>
            {sects.map((value) => (
              <option key={value} value={value}>
                {sectLabel(value)}
              </option>
            ))}
          </select>
        </Field>
        <Field id="picker-type" label={t("search.type")}>
          <select
            id="picker-type"
            value={type}
            onChange={(event) => reset(setType)(event.target.value)}
            className={inputClass}
          >
            <option value="">{t("search.any")}</option>
            {types.map((value) => (
              <option key={value} value={value}>
                {skillTypeLabel(value)}
              </option>
            ))}
          </select>
        </Field>
        <Field id="picker-grade" label={t("search.grade")}>
          <select
            id="picker-grade"
            value={grade}
            onChange={(event) => reset(setGrade)(event.target.value)}
            className={inputClass}
          >
            <option value="">{t("search.any")}</option>
            {grades.map(([value, label]) => (
              <option key={value} value={String(value)}>
                {value} · {label}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <div className="mt-2">
        <FavoritesToggle
          checked={favoritesOnly}
          onChange={(value) => {
            setFavoritesOnly(value);
            setPage(1);
          }}
          loggedIn={loggedIn}
        />
      </div>

      <div className="mt-3 min-h-0 flex-1 overflow-y-auto" aria-live="polite">
        {loadError && <p className="rounded border border-red-300 bg-red-50 p-3 text-red-800">{loadError}</p>}
        {!cached && !loadError && <p className="text-gray-600">{t("planner.loadingList")}</p>}
        {cached && favoritesOnly && !loggedIn && (
          <p className="rounded border border-gray-300 bg-gray-50 p-3">{t("planner.loginForFavorites")}</p>
        )}
        {cached && (!favoritesOnly || loggedIn) && shown.length === 0 && (
          <p className="rounded border border-gray-300 bg-gray-50 p-3">
            {favoritesOnly ? t("planner.noFavorites") : t("search.empty")}
          </p>
        )}
        {shown.length > 0 && (!favoritesOnly || loggedIn) && (
          <ul className="divide-y divide-gray-200 rounded border border-gray-300">
            {shown.map((item) => (
              <ResultRow
                key={item.id}
                item={item}
                disabledReason={reasonFor(item)}
                onPick={() => onPick(toKnown(item))}
              />
            ))}
          </ul>
        )}
      </div>
      <PickerPager page={current} pages={pages} onPage={setPage} />
    </>
  );
}

type EquipmentState = { key: string; result?: GameSearchResult; error?: string };

function EquipmentPicker({ target, onPick }: Props & {
  target: { kind: "equipment"; slot: EquipmentSlot };
}) {
  const slot = target.slot;
  const kind = equipmentKind(slot);
  const [meta, setMeta] = useState<GameMeta | null>(null);
  const [criteria, setCriteria] = useState("");
  const [type, setType] = useState("");
  const [grade, setGrade] = useState("");
  const [page, setPage] = useState(1);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [state, setState] = useState<EquipmentState>({ key: "" });
  const [favoriteRecords, setFavoriteRecords] = useState<GameItem[] | null>(null);
  const { loggedIn, favorites } = useFavorites(favoritesOnly);

  const request: GameSearchParams = {
    criteria: criteria.trim(),
    kind,
    slot: kind === "armor" ? slot : "",
    type: kind === "weapon" ? type : "",
    grade,
    page: String(page),
    limit: String(PAGE_SIZE),
  };
  const key = JSON.stringify(request);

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
    if (favoritesOnly) return;
    let active = true;
    const parsed = JSON.parse(key) as GameSearchParams;
    const timer = window.setTimeout(() => {
      searchGame(parsed)
        .then((result) => active && setState({ key, result }))
        .catch((error) => active && setState({ key, error: errorMessage(error) }));
    }, 250);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [key, favoritesOnly]);

  useEffect(() => {
    if (!favoritesOnly || !favorites) return;
    let active = true;
    const refs = favorites.filter((f) => f.kind === kind).slice(0, 40);
    Promise.all(refs.map((f) => fetchGameItem(f.itemRef).catch(() => null)))
      .then((records) => active && setFavoriteRecords(records.filter((r): r is GameItem => r !== null)))
      .catch(() => active && setFavoriteRecords([]));
    return () => {
      active = false;
    };
  }, [favoritesOnly, favorites, kind]);

  const needle = criteria.trim();
  const favoriteList = (favoriteRecords ?? []).filter(
    (item) =>
      (kind !== "armor" || item.slot === slot) &&
      (!needle || item.name.includes(needle)) &&
      (!grade || String(item.grade) === grade),
  ) as GameItemSummary[];

  const loading = !favoritesOnly && state.key !== key;
  const result = loading ? undefined : state.result;
  const error = loading ? undefined : state.error;
  const pages = result ? Math.max(1, Math.ceil(result.total / result.limit)) : 1;

  const onFilter = (setter: (value: string) => void) => (value: string) => {
    setter(value);
    setPage(1);
  };

  const list = favoritesOnly ? favoriteList : (result?.items ?? []);

  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Field id="picker-name" label={t("search.nameLabel")}>
          <input
            id="picker-name"
            type="search"
            value={criteria}
            onChange={(event) => onFilter(setCriteria)(event.target.value)}
            placeholder={t("search.namePlaceholder")}
            className={inputClass}
            autoFocus
          />
        </Field>
        {kind === "weapon" && (
          <Field id="picker-type" label={t("search.type")}>
            <select
              id="picker-type"
              value={type}
              onChange={(event) => onFilter(setType)(event.target.value)}
              className={inputClass}
              disabled={favoritesOnly}
            >
              <option value="">{t("search.any")}</option>
              {(meta?.weaponTypes ?? []).map((value) => (
                <option key={value} value={value}>
                  {weaponTypeLabel(value)}
                </option>
              ))}
            </select>
          </Field>
        )}
        <Field id="picker-grade" label={t("search.grade")}>
          <select
            id="picker-grade"
            value={grade}
            onChange={(event) => onFilter(setGrade)(event.target.value)}
            className={inputClass}
          >
            <option value="">{t("search.any")}</option>
            {(meta?.grades ?? []).map((g) => (
              <option key={g.grade} value={String(g.grade)}>
                {g.grade} · {g.label}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <div className="mt-2">
        <FavoritesToggle
          checked={favoritesOnly}
          onChange={(value) => {
            setFavoritesOnly(value);
            setPage(1);
          }}
          loggedIn={loggedIn}
        />
      </div>

      <div className="mt-3 min-h-0 flex-1 overflow-y-auto" aria-live="polite">
        {!favoritesOnly && loading && <p className="text-gray-600">{t("planner.loadingList")}</p>}
        {error && <p className="rounded border border-red-300 bg-red-50 p-3 text-red-800">{error}</p>}
        {favoritesOnly && !loggedIn && (
          <p className="rounded border border-gray-300 bg-gray-50 p-3">{t("planner.loginForFavorites")}</p>
        )}
        {favoritesOnly && loggedIn && favoriteRecords === null && (
          <p className="text-gray-600">{t("planner.loadingList")}</p>
        )}
        {(favoritesOnly ? loggedIn && favoriteRecords !== null : Boolean(result)) && list.length === 0 && (
          <p className="rounded border border-gray-300 bg-gray-50 p-3">
            {favoritesOnly ? t("planner.noFavorites") : t("search.empty")}
          </p>
        )}
        {list.length > 0 && (
          <ul className="divide-y divide-gray-200 rounded border border-gray-300">
            {list.map((item) => (
              <ResultRow key={item.id} item={item} disabledReason="" onPick={() => onPick(toKnown(item))} />
            ))}
          </ul>
        )}
      </div>
      {!favoritesOnly && <PickerPager page={page} pages={pages} onPage={setPage} />}
    </>
  );
}

export default function ItemPicker(props: Props) {
  const { target, onClose } = props;
  const title =
    target.kind === "skill"
      ? `${t("planner.pickSkill")} · ${rowLabel(target.row)}`
      : `${t("planner.pickEquipment")} · ${equipmentSlotLabel(target.slot)}`;

  return (
    <Shell title={title} onClose={onClose}>
      {target.kind === "skill" ? (
        <SkillPicker {...props} target={target} />
      ) : (
        <EquipmentPicker {...props} target={target} />
      )}
    </Shell>
  );
}
