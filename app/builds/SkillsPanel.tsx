"use client";

import ItemIcon from "@/app/components/ItemIcon";
import { ROW_STYLE, rowLabel, type KnownItem } from "@/app/builds/plannerLabels";
import {
  MAX_NEIGONG_SLOTS,
  MAX_ROW_SLOTS,
  MIN_NEIGONG_SLOTS,
  OTHER_ROWS,
  rowCapacity,
  rowUsed,
  skillCost,
  utilityAssigned,
  utilityPool,
  type Draft,
} from "@/app/builds/plannerModel";
import { SKILL_ROWS, type SkillRow } from "@/app/game/skillSlots";
import { t } from "@/app/i18n/labels";

const CELL = 64;
const GAP = 6;

type Props = {
  className?: string;
  draft: Draft;
  known: Record<string, KnownItem>;
  onAdd: (row: SkillRow) => void;
  onRemove: (row: SkillRow, itemId: string) => void;
  onAlloc: (row: SkillRow, delta: number) => void;
};

const stepButton =
  "h-7 w-7 rounded border border-gray-400 bg-white leading-none hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40";

export default function SkillsPanel({ className = "", draft, known, onAdd, onRemove, onAlloc }: Props) {
  const pool = utilityPool(draft);
  const assigned = utilityAssigned(draft);

  return (
    <section className={`rounded border border-gray-300 bg-white p-4 ${className}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-bold">{t("planner.skills")}</h2>
        <p className="text-sm text-gray-700">
          {t("planner.pool")}: <span className="tabular-nums font-bold">{pool - assigned}</span> / {pool}
        </p>
      </div>

      <div className="mt-3 flex flex-col gap-4">
        {SKILL_ROWS.map((row) => {
          const style = ROW_STYLE[row];
          const used = rowUsed(draft, row);
          const capacity = rowCapacity(draft, row);
          const over = used > capacity;
          const isNeigong = row === "neigong";
          const canDecrease = isNeigong
            ? draft.neigongSlots > MIN_NEIGONG_SLOTS && capacity - 1 >= used
            : draft.alloc[row as (typeof OTHER_ROWS)[number]] > 0 && capacity - 1 >= used;
          const canIncrease = isNeigong
            ? draft.neigongSlots < MAX_NEIGONG_SLOTS
            : assigned < pool && capacity < MAX_ROW_SLOTS;

          return (
            <div key={row} className={`rounded border-l-4 ${style.border} ${style.bg} p-3`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className={`font-bold ${style.text}`}>{rowLabel(row)}</h3>
                <div className="flex items-center gap-2">
                  <span className={`tabular-nums text-sm ${over ? "font-bold text-red-700" : "text-gray-700"}`}>
                    {used} / {capacity} {t("planner.slotsUsed")}
                  </span>
                  <button
                    type="button"
                    className={stepButton}
                    aria-label={`${rowLabel(row)}: ${t("planner.removeSlot")}`}
                    disabled={!canDecrease}
                    onClick={() => onAlloc(row, -1)}
                  >
                    −
                  </button>
                  <button
                    type="button"
                    className={stepButton}
                    aria-label={`${rowLabel(row)}: ${t("planner.addSlot")}`}
                    disabled={!canIncrease}
                    onClick={() => onAlloc(row, 1)}
                  >
                    +
                  </button>
                </div>
              </div>

              {over && (
                <p role="alert" className="mt-1 text-sm text-red-700">
                  {rowLabel(row)} {t("planner.overCapacity")}
                </p>
              )}

              <ul className="mt-2 flex flex-wrap" style={{ gap: GAP }}>
                {draft.skills[row].map((id) => {
                  const cost = skillCost(id);
                  const item = known[id];
                  return (
                    <li
                      key={id}
                      className="relative flex h-20 flex-col items-center justify-center gap-1 rounded border border-gray-400 bg-white px-1"
                      style={{ width: cost * CELL + (cost - 1) * GAP }}
                    >
                      <ItemIcon itemId={id} name={item?.name ?? "?"} element={item?.fiveElements} size={34} />
                      <span className="line-clamp-2 text-center text-xs leading-tight">
                        {item ? (item.missing ? t("planner.unknownItem") : item.name) : "…"}
                      </span>
                      <button
                        type="button"
                        onClick={() => onRemove(row, id)}
                        aria-label={`${t("planner.remove")} ${item?.name ?? id}`}
                        className="absolute right-0.5 top-0.5 h-5 w-5 rounded text-xs leading-none text-gray-600 hover:bg-gray-200"
                      >
                        ×
                      </button>
                    </li>
                  );
                })}
                {Array.from({ length: Math.max(0, capacity - used) }, (_, index) => (
                  <li key={`empty-${index}`}>
                    <button
                      type="button"
                      onClick={() => onAdd(row)}
                      aria-label={`${t("planner.addSkill")}: ${rowLabel(row)}`}
                      className="flex h-20 items-center justify-center rounded border-2 border-dashed border-gray-400 bg-white/60 text-2xl text-gray-500 hover:bg-white"
                      style={{ width: CELL }}
                    >
                      +
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
