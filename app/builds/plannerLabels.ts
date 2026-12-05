import type { EquipmentSlot } from "@/app/builds/plannerModel";
import type { SkillRow } from "@/app/game/skillSlots";
import { slotLabel } from "@/app/i18n/gameTerms";
import { t } from "@/app/i18n/labels";

export type KnownItem = {
  id: string;
  name: string;
  kind: string;
  gradeLabel?: string;
  fiveElements?: string;
  missing?: boolean;
};

export const toKnown = (item: {
  id: string;
  kind: string;
  name: string;
  gradeLabel?: unknown;
  fiveElements?: unknown;
}): KnownItem => ({
  id: item.id,
  kind: item.kind,
  name: item.name,
  gradeLabel: typeof item.gradeLabel === "string" ? item.gradeLabel : undefined,
  fiveElements: typeof item.fiveElements === "string" ? item.fiveElements : undefined,
});

export const rowLabel = (row: SkillRow) => {
  switch (row) {
    case "neigong":
      return t("planner.rowNeigong");
    case "annihilation":
      return t("planner.rowAnnihilation");
    case "nimble":
      return t("planner.rowNimble");
    case "protection":
      return t("planner.rowProtection");
    case "acumen":
      return t("planner.rowAcumen");
  }
};

export const ROW_STYLE: Record<SkillRow, { border: string; text: string; bg: string }> = {
  neigong: { border: "border-teal-600", text: "text-teal-800", bg: "bg-teal-50" },
  annihilation: { border: "border-red-600", text: "text-red-800", bg: "bg-red-50" },
  nimble: { border: "border-green-600", text: "text-green-800", bg: "bg-green-50" },
  protection: { border: "border-amber-500", text: "text-amber-800", bg: "bg-amber-50" },
  acumen: { border: "border-purple-600", text: "text-purple-800", bg: "bg-purple-50" },
};

export const equipmentSlotLabel = (slot: EquipmentSlot) => {
  if (slot.startsWith("weapon-")) return `${t("planner.weapon")} ${slot.slice(-1)}`;
  if (slot.startsWith("accessory-")) return `${t("planner.accessory")} ${slot.slice(-1)}`;
  return slotLabel(slot);
};

export const equipmentKind = (slot: EquipmentSlot) => {
  if (slot.startsWith("weapon-")) return "weapon";
  if (slot.startsWith("accessory-")) return "accessory";
  return "armor";
};
