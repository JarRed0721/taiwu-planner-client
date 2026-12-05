"use client";

import { equipmentSlotLabel, type KnownItem } from "@/app/builds/plannerLabels";
import { type Draft, type EquipmentSlot } from "@/app/builds/plannerModel";
import { t } from "@/app/i18n/labels";

type Props = {
  className?: string;
  draft: Draft;
  known: Record<string, KnownItem>;
  onChoose: (slot: EquipmentSlot) => void;
  onClear: (slot: EquipmentSlot) => void;
};

const ARMOR: EquipmentSlot[] = ["head", "body", "hands", "feet"];
const WEAPONS: EquipmentSlot[] = ["weapon-1", "weapon-2", "weapon-3"];
const ACCESSORIES: EquipmentSlot[] = ["accessory-1", "accessory-2", "accessory-3"];

export default function EquipmentPanel({ className = "", draft, known, onChoose, onClear }: Props) {
  const slotBox = (slot: EquipmentSlot, inline: boolean) => {
    const id = draft.equipment[slot];
    const item = id ? known[id] : undefined;
    return (
      <li key={slot} className="relative">
        <button
          type="button"
          onClick={() => onChoose(slot)}
          className={`flex w-full rounded border border-gray-400 bg-white px-2 py-1 pr-6 text-left hover:bg-gray-50 ${
            inline
              ? "min-h-11 items-center justify-between gap-2"
              : "min-h-14 flex-col items-start justify-center"
          }`}
        >
          <span className="text-xs text-gray-600">{equipmentSlotLabel(slot)}</span>
          {id ? (
            <span className="line-clamp-2 text-sm font-bold leading-tight">
              {item ? (item.missing ? t("planner.unknownItem") : item.name) : "…"}
              {item?.gradeLabel && (
                <span className="ml-1 text-xs font-normal text-gray-600">{item.gradeLabel}</span>
              )}
            </span>
          ) : (
            <span className="text-sm text-gray-500">+ {t("planner.choose")}</span>
          )}
        </button>
        {id && (
          <button
            type="button"
            onClick={() => onClear(slot)}
            aria-label={`${t("planner.remove")} ${equipmentSlotLabel(slot)}`}
            className="absolute right-1 top-1 h-5 w-5 rounded text-xs leading-none text-gray-600 hover:bg-gray-200"
          >
            ×
          </button>
        )}
      </li>
    );
  };

  return (
    <section className={`rounded border border-gray-300 bg-white p-4 ${className}`}>
      <h2 className="text-lg font-bold">{t("planner.equipment")}</h2>
      <ul className="mt-3 grid grid-cols-2 gap-2">{ARMOR.map((slot) => slotBox(slot, false))}</ul>
      <ul className="mt-3 flex flex-col gap-2">{WEAPONS.map((slot) => slotBox(slot, true))}</ul>
      <ul className="mt-3 flex flex-col gap-2">{ACCESSORIES.map((slot) => slotBox(slot, true))}</ul>
    </section>
  );
}
