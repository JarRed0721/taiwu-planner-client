"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import axios from "axios";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  createBuild,
  deleteBuild,
  fetchBuild,
  updateBuild,
  type Build,
} from "@/app/builds/client";
import EquipmentPanel from "@/app/builds/EquipmentPanel";
import ItemPicker, { type PickerTarget } from "@/app/builds/ItemPicker";
import {
  clearStoredDraft,
  buildToDraft,
  draftRefs,
  draftToInput,
  emptyDraft,
  MAX_ROW_SLOTS,
  normalizeDraft,
  overCapacityRows,
  readStoredDraft,
  rowCapacity,
  rowUsed,
  storeDraft,
  utilityAssigned,
  utilityPool,
  type Draft,
  type EquipmentSlot,
} from "@/app/builds/plannerModel";
import { rowLabel, toKnown, type KnownItem } from "@/app/builds/plannerLabels";
import SaveBuildButton from "@/app/builds/SaveBuildButton";
import SkillsPanel from "@/app/builds/SkillsPanel";
import StatsPanel from "@/app/builds/StatsPanel";
import { fetchGameItem, type GameItemSummary } from "@/app/game/client";
import { skillSlotInfo, type SkillRow } from "@/app/game/skillSlots";
import { t } from "@/app/i18n/labels";
import { errorMessage } from "@/app/lib/http";
import { useAccount } from "@/app/users/AccountContext";

const panel = "rounded border border-gray-300 bg-white p-4";
const inputClass = "w-full rounded border border-gray-400 bg-white px-2 py-1.5";

export default function BuildPlanner({ buildId }: { buildId: number | null }) {
  const router = useRouter();
  const pathname = usePathname();
  const { currentUser, loading: accountLoading } = useAccount();

  const [draft, setDraft] = useState<Draft | null>(null);
  const [build, setBuild] = useState<Build | null>(null);
  const [loadError, setLoadError] = useState("");
  const [restored, setRestored] = useState(false);
  const [known, setKnown] = useState<Record<string, KnownItem>>({});
  const [picker, setPicker] = useState<PickerTarget | null>(null);
  const [candidateCache, setCandidateCache] = useState<Partial<Record<SkillRow, GameItemSummary[]>>>({});
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const touched = useRef(false);
  const requested = useRef(new Set<string>());

  useEffect(() => {
    let active = true;
    (async () => {
      if (buildId === null) {
        await Promise.resolve();
        if (!active) return;
        const stored = readStoredDraft(null);
        setDraft(stored ?? emptyDraft());
        setRestored(Boolean(stored));
        return;
      }
      try {
        const data = await fetchBuild(buildId);
        if (!active) return;
        const stored = readStoredDraft(buildId);
        setBuild(data);
        setDraft(stored ?? buildToDraft(data));
        setRestored(Boolean(stored));
      } catch (e) {
        if (!active) return;
        const notFound = axios.isAxiosError(e) && e.response?.status === 404;
        setLoadError(notFound ? t("planner.notFound") : errorMessage(e));
      }
    })();
    return () => {
      active = false;
    };
  }, [buildId]);

  useEffect(() => {
    if (draft && touched.current) storeDraft(buildId, draft);
  }, [draft, buildId]);

  useEffect(() => {
    if (!draft) return;
    for (const ref of draftRefs(draft)) {
      if (known[ref] || requested.current.has(ref)) continue;
      requested.current.add(ref);
      fetchGameItem(ref)
        .then((item) => setKnown((prev) => ({ ...prev, [ref]: toKnown(item) })))
        .catch((e) => {
          const missing = axios.isAxiosError(e) && e.response?.status === 404;
          setKnown((prev) => ({ ...prev, [ref]: { id: ref, name: ref, kind: "", missing } }));
        });
    }
  }, [draft, known]);

  const update = useCallback((change: (current: Draft) => Draft) => {
    touched.current = true;
    setMessage("");
    setDraft((current) => (current ? normalizeDraft(change(current)) : current));
  }, []);

  const onCache = useCallback((row: SkillRow, items: GameItemSummary[]) => {
    setCandidateCache((prev) => ({ ...prev, [row]: items }));
  }, []);

  const closePicker = useCallback(() => setPicker(null), []);

  if (loadError) {
    return (
      <div>
        <p role="alert" className="rounded border border-red-300 bg-red-50 p-3 text-red-800">
          {loadError}
        </p>
        <p className="mt-3">
          <Link href="/" className="text-blue-700 underline">
            ◀ {t("planner.backHome")}
          </Link>
        </p>
      </div>
    );
  }

  if (!draft) return <p className="text-gray-600">{t("planner.loading")}</p>;

  const isOwner = Boolean(build && currentUser && build.ownerId === currentUser.id);
  const isAdmin = currentUser?.role === "ADMIN";

  const addSkill = (row: SkillRow, item: KnownItem) => {
    setKnown((prev) => ({ ...prev, [item.id]: item }));
    update((current) => {
      const info = skillSlotInfo(item.id);
      if (!info || current.skills[row].includes(item.id)) return current;
      if (rowUsed(current, row) + info.cost > rowCapacity(current, row)) return current;
      return { ...current, skills: { ...current.skills, [row]: [...current.skills[row], item.id] } };
    });
    setPicker(null);
  };

  const addEquipment = (slot: EquipmentSlot, item: KnownItem) => {
    setKnown((prev) => ({ ...prev, [item.id]: item }));
    update((current) => ({ ...current, equipment: { ...current.equipment, [slot]: item.id } }));
    setPicker(null);
  };

  const removeSkill = (row: SkillRow, itemId: string) =>
    update((current) => ({
      ...current,
      skills: { ...current.skills, [row]: current.skills[row].filter((id) => id !== itemId) },
    }));

  const clearEquipment = (slot: EquipmentSlot) =>
    update((current) => ({ ...current, equipment: { ...current.equipment, [slot]: null } }));

  const changeNeigongSlots = (delta: number) =>
    update((current) => ({ ...current, neigongSlots: current.neigongSlots + delta }));

  const changeAlloc = (row: SkillRow, delta: number) => {
    if (row === "neigong") {
      changeNeigongSlots(delta);
      return;
    }
    update((current) => {
      if (delta > 0 && utilityAssigned(current) >= utilityPool(current)) return current;
      if (delta > 0 && rowCapacity(current, row) >= MAX_ROW_SLOTS) return current;
      const next = current.alloc[row] + delta;
      if (next < 0) return current;
      if (delta < 0 && rowCapacity(current, row) - 1 < rowUsed(current, row)) return current;
      return { ...current, alloc: { ...current.alloc, [row]: next } };
    });
  };

  const changeStat = (key: string, value: number | null) =>
    update((current) => {
      const stats = { ...current.stats };
      if (value === null) delete stats[key];
      else stats[key] = value;
      return { ...current, stats };
    });

  const discardDraft = () => {
    clearStoredDraft(buildId);
    touched.current = false;
    setDraft(build ? buildToDraft(build) : emptyDraft());
    setRestored(false);
    setMessage("");
  };

  const save = async (asNew: boolean) => {
    setError("");
    setMessage("");
    if (!currentUser) {
      router.push(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }
    if (!draft.title.trim()) {
      setError(t("planner.titleRequired"));
      return;
    }
    const over = overCapacityRows(draft);
    if (over.length > 0) {
      setError(`${over.map(rowLabel).join(", ")} ${t("planner.overCapacity")}`);
      return;
    }
    setSaving(true);
    try {
      const input = draftToInput(draft);
      if (build && isOwner && !asNew) {
        const updated = await updateBuild(build.id, input);
        setBuild(updated);
        clearStoredDraft(build.id);
        touched.current = false;
        setRestored(false);
        setMessage(t("planner.saved"));
      } else {
        const created = await createBuild(input);
        clearStoredDraft(buildId);
        touched.current = false;
        router.push(`/builds/${created.id}`);
      }
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  const share = async () => {
    setError("");
    try {
      await navigator.clipboard.writeText(window.location.href);
      setMessage(t("planner.linkCopied"));
    } catch {
      setError(window.location.href);
    }
  };

  const remove = async () => {
    if (!build) return;
    setError("");
    try {
      await deleteBuild(build.id);
      clearStoredDraft(build.id);
      touched.current = false;
      router.push("/");
    } catch (e) {
      setError(errorMessage(e));
      setConfirmingDelete(false);
    }
  };

  const saveLabel = !currentUser
    ? t("planner.loginToSave")
    : build
      ? isOwner
        ? t("planner.saveChanges")
        : t("planner.saveCopy")
      : t("planner.save");

  const skillTarget = picker?.kind === "skill" ? picker : null;
  const remaining = skillTarget
    ? rowCapacity(draft, skillTarget.row) - rowUsed(draft, skillTarget.row)
    : 0;

  const authorName = build
    ? build.owner.displayName || build.owner.username
    : currentUser
      ? currentUser.displayName || currentUser.username
      : t("planner.authorGuest");

  return (
    <div>
      <h1 className="text-2xl font-bold">{build ? build.title : t("planner.newTitle")}</h1>

      {restored && (
        <p className="mt-3 flex flex-wrap items-center gap-3 rounded border border-yellow-400 bg-yellow-50 p-3">
          <span>{t("planner.restored")}</span>
          <button
            type="button"
            onClick={discardDraft}
            className="rounded border border-gray-500 px-3 py-1 hover:bg-yellow-100"
          >
            {t("planner.discard")}
          </button>
        </p>
      )}

      <div className="mt-4 grid gap-4 xl:grid-cols-[18rem_minmax(0,1fr)_26rem]">
        <div className="flex flex-col gap-4">
          <section className={panel}>
            <h2 className="text-lg font-bold">{t("planner.details")}</h2>
            <div className="mt-3 flex flex-col gap-3">
              <label htmlFor="build-title" className="flex flex-col gap-1 text-sm">
                {t("planner.titleLabel")}
                <input
                  id="build-title"
                  value={draft.title}
                  maxLength={100}
                  onChange={(event) => update((d) => ({ ...d, title: event.target.value }))}
                  placeholder={t("planner.titlePlaceholder")}
                  className={inputClass}
                />
              </label>
              <p className="text-sm">
                <span className="text-gray-600">{t("planner.author")}: </span>
                {build ? (
                  <Link href={`/profile/${build.owner.id}`} className="text-blue-700 underline">
                    {authorName}
                  </Link>
                ) : (
                  <span>{currentUser ? `${authorName} (${t("planner.authorYou")})` : authorName}</span>
                )}
              </p>
              {build && <SaveBuildButton buildId={build.id} ownerId={build.ownerId} />}
              <label htmlFor="build-description" className="flex flex-col gap-1 text-sm">
                {t("planner.descLabel")}
                <textarea
                  id="build-description"
                  value={draft.description}
                  maxLength={2000}
                  rows={5}
                  onChange={(event) => update((d) => ({ ...d, description: event.target.value }))}
                  placeholder={t("planner.descPlaceholder")}
                  className={inputClass}
                />
              </label>
            </div>
          </section>

          <EquipmentPanel
            className="flex-1"
            draft={draft}
            known={known}
            onChoose={(slot) => setPicker({ kind: "equipment", slot })}
            onClear={clearEquipment}
          />
        </div>

        <div className="flex flex-col gap-4">
          <SkillsPanel
            className="flex-1"
            draft={draft}
            known={known}
            onAdd={(row) => setPicker({ kind: "skill", row })}
            onRemove={removeSkill}
            onAlloc={changeAlloc}
          />

          <section className={panel}>
            <h2 className="text-lg font-bold">{t("planner.actions")}</h2>
            {!currentUser && !accountLoading && (
              <p className="mt-2 text-sm text-gray-600">{t("planner.loginHint")}</p>
            )}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => save(false)}
                disabled={saving}
                className="rounded bg-gray-900 px-3 py-2 text-white hover:bg-gray-700 disabled:opacity-60"
              >
                {saving ? t("planner.saving") : saveLabel}
              </button>
              {build && isOwner && (
                <button
                  type="button"
                  onClick={() => save(true)}
                  disabled={saving}
                  className="rounded border border-gray-500 px-3 py-2 hover:bg-gray-100 disabled:opacity-60"
                >
                  {t("planner.saveAsNew")}
                </button>
              )}
              <button
                type="button"
                onClick={share}
                disabled={!build}
                className="rounded border border-gray-500 px-3 py-2 hover:bg-gray-100 disabled:opacity-50"
              >
                {t("planner.share")}
              </button>
              {!build && <p className="text-xs text-gray-600">{t("planner.shareHint")}</p>}
              {build && (isOwner || isAdmin) &&
                (confirmingDelete ? (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={remove}
                      className="flex-1 rounded bg-red-700 px-3 py-2 text-white hover:bg-red-600"
                    >
                      {t("planner.confirmDelete")}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmingDelete(false)}
                      className="rounded border border-gray-500 px-3 py-2 hover:bg-gray-100"
                    >
                      {t("planner.cancel")}
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmingDelete(true)}
                    className="rounded border border-red-500 px-3 py-2 text-red-700 hover:bg-red-50"
                  >
                    {t("planner.delete")}
                  </button>
                ))}
            </div>
            <div aria-live="polite">
              {message && <p className="mt-3 text-sm text-green-800">{message}</p>}
              {error && (
                <p role="alert" className="mt-3 text-sm text-red-700">
                  {error}
                </p>
              )}
            </div>
          </section>
        </div>

        <div className="flex flex-col">
          <StatsPanel className="flex-1" stats={draft.stats} onChange={changeStat} />
        </div>
      </div>

      {picker && (
        <ItemPicker
          target={picker}
          remaining={remaining}
          taken={Object.values(draft.skills).flat()}
          candidateCache={candidateCache}
          onCache={onCache}
          onPick={(item) => {
            if (picker.kind === "skill") addSkill(picker.row, item);
            else addEquipment(picker.slot, item);
          }}
          onClose={closePicker}
        />
      )}
    </div>
  );
}
