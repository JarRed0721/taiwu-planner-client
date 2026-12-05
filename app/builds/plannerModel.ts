import type { Build, BuildInput, BuildItemInput } from "@/app/builds/client";
import { SKILL_ROWS, skillSlotInfo, type SkillRow } from "@/app/game/skillSlots";

export const OTHER_ROWS = ["annihilation", "nimble", "protection", "acumen"] as const;
export type OtherRow = (typeof OTHER_ROWS)[number];

export const EQUIPMENT_SLOTS = [
  "head",
  "body",
  "hands",
  "feet",
  "weapon-1",
  "weapon-2",
  "weapon-3",
  "accessory-1",
  "accessory-2",
  "accessory-3",
] as const;
export type EquipmentSlot = (typeof EQUIPMENT_SLOTS)[number];

export const MIN_NEIGONG_SLOTS = 6;
export const MAX_NEIGONG_SLOTS = 9;
export const MAX_ROW_SLOTS = 9;

const PLAYER_NO_SECT_SKILLS = new Set(["skill-0", "skill-1", "skill-2", "skill-3"]);

export const isPlayerSkill = (item: { id: string; sect?: string }) =>
  item.sect !== "无门无派" || PLAYER_NO_SECT_SKILLS.has(item.id);

export type Draft = {
  title: string;
  description: string;
  neigongSlots: number;
  alloc: Record<OtherRow, number>;
  skills: Record<SkillRow, string[]>;
  equipment: Record<EquipmentSlot, string | null>;
  stats: Record<string, number>;
};

const ALLOC_KEYS: Record<OtherRow, string> = {
  annihilation: "allocAnnihilation",
  nimble: "allocNimble",
  protection: "allocProtection",
  acumen: "allocAcumen",
};

export const emptyDraft = (): Draft => ({
  title: "",
  description: "",
  neigongSlots: MIN_NEIGONG_SLOTS,
  alloc: { annihilation: 0, nimble: 0, protection: 0, acumen: 0 },
  skills: { neigong: [], annihilation: [], nimble: [], protection: [], acumen: [] },
  equipment: {
    head: null,
    body: null,
    hands: null,
    feet: null,
    "weapon-1": null,
    "weapon-2": null,
    "weapon-3": null,
    "accessory-1": null,
    "accessory-2": null,
    "accessory-3": null,
  },
  stats: {},
});

export const skillCost = (itemId: string) => skillSlotInfo(itemId)?.cost ?? 1;

export const rowUsed = (draft: Draft, row: SkillRow) =>
  draft.skills[row].reduce((sum, id) => sum + skillCost(id), 0);

export const utilityPool = (draft: Draft) =>
  draft.skills.neigong.reduce((sum, id) => sum + (skillSlotInfo(id)?.generic ?? 0), 0);

export const utilityAssigned = (draft: Draft) =>
  OTHER_ROWS.reduce((sum, row) => sum + draft.alloc[row], 0);

export const rowCapacity = (draft: Draft, row: SkillRow) => {
  if (row === "neigong") return draft.neigongSlots;
  const index = OTHER_ROWS.indexOf(row);
  const specific = draft.skills.neigong.reduce(
    (sum, id) => sum + (skillSlotInfo(id)?.specific[index] ?? 0),
    0,
  );
  return Math.min(MAX_ROW_SLOTS, 1 + specific + draft.alloc[row]);
};

export const normalizeDraft = (draft: Draft): Draft => {
  const neigongSlots = Math.min(MAX_NEIGONG_SLOTS, Math.max(MIN_NEIGONG_SLOTS, draft.neigongSlots));
  const alloc = { ...draft.alloc };
  let excess = utilityAssigned({ ...draft, alloc }) - utilityPool(draft);
  for (const row of [...OTHER_ROWS].reverse()) {
    if (excess <= 0) break;
    const cut = Math.min(alloc[row], excess);
    alloc[row] -= cut;
    excess -= cut;
  }
  return { ...draft, neigongSlots, alloc };
};

export const overCapacityRows = (draft: Draft): SkillRow[] =>
  SKILL_ROWS.filter((row) => rowUsed(draft, row) > rowCapacity(draft, row));

export const draftRefs = (draft: Draft): string[] => {
  const refs = new Set<string>();
  for (const row of SKILL_ROWS) draft.skills[row].forEach((id) => refs.add(id));
  for (const slot of EQUIPMENT_SLOTS) {
    const id = draft.equipment[slot];
    if (id) refs.add(id);
  }
  return [...refs];
};

export const draftToInput = (draft: Draft): BuildInput => {
  const items: BuildItemInput[] = [];
  for (const row of SKILL_ROWS) {
    for (const itemRef of draft.skills[row]) items.push({ itemRef, slot: row });
  }
  for (const slot of EQUIPMENT_SLOTS) {
    const itemRef = draft.equipment[slot];
    if (itemRef) items.push({ itemRef, slot });
  }
  const baseStats: Record<string, number> = { ...draft.stats, neigongSlots: draft.neigongSlots };
  for (const row of OTHER_ROWS) baseStats[ALLOC_KEYS[row]] = draft.alloc[row];
  return {
    title: draft.title.trim(),
    description: draft.description.trim(),
    sect: null,
    baseStats,
    items,
  };
};

export const buildToDraft = (build: Build): Draft => {
  const draft = emptyDraft();
  draft.title = build.title;
  draft.description = build.description;

  const reserved = new Set<string>(["neigongSlots", ...Object.values(ALLOC_KEYS)]);
  draft.neigongSlots = build.baseStats.neigongSlots ?? MIN_NEIGONG_SLOTS;
  for (const row of OTHER_ROWS) draft.alloc[row] = build.baseStats[ALLOC_KEYS[row]] ?? 0;
  for (const [key, value] of Object.entries(build.baseStats)) {
    if (!reserved.has(key) && typeof value === "number") draft.stats[key] = value;
  }

  for (const item of build.items) {
    if ((SKILL_ROWS as string[]).includes(item.slot)) {
      draft.skills[item.slot as SkillRow].push(item.itemRef);
    } else if ((EQUIPMENT_SLOTS as readonly string[]).includes(item.slot)) {
      draft.equipment[item.slot as EquipmentSlot] = item.itemRef;
    }
  }
  return normalizeDraft(draft);
};

export const draftStorageKey = (buildId: number | null) => `taiwu-draft:${buildId ?? "new"}`;

export const readStoredDraft = (buildId: number | null): Draft | null => {
  try {
    const raw = window.sessionStorage.getItem(draftStorageKey(buildId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Draft;
    const base = emptyDraft();
    return normalizeDraft({
      ...base,
      ...parsed,
      alloc: { ...base.alloc, ...parsed.alloc },
      skills: { ...base.skills, ...parsed.skills },
      equipment: { ...base.equipment, ...parsed.equipment },
      stats: { ...parsed.stats },
    });
  } catch {
    return null;
  }
};

export const storeDraft = (buildId: number | null, draft: Draft) => {
  try {
    window.sessionStorage.setItem(draftStorageKey(buildId), JSON.stringify(draft));
  } catch {}
};

export const clearStoredDraft = (buildId: number | null) => {
  try {
    window.sessionStorage.removeItem(draftStorageKey(buildId));
  } catch {}
};
