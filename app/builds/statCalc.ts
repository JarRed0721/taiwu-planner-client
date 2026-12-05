import { bi } from "@/app/i18n/labels";

export const PRIMARY_STATS = [
  { key: "strength", en: "Strength", zh: "膂力" },
  { key: "agility", en: "Agility", zh: "灵敏" },
  { key: "willpower", en: "Willpower", zh: "定力" },
  { key: "constitution", en: "Constitution", zh: "体质" },
  { key: "rootBone", en: "Root Bone", zh: "根骨" },
  { key: "comprehension", en: "Comprehension", zh: "悟性" },
] as const;

export const QI_TYPES = [
  { key: "qiAnnihilation", en: "Annihilation", zh: "摧破" },
  { key: "qiNimble", en: "Nimble", zh: "轻灵" },
  { key: "qiProtection", en: "Protection", zh: "护体" },
  { key: "qiAcumen", en: "Acumen", zh: "奇窍" },
] as const;

export const MAX_STAT_INPUT = 99999;

type Need = [number, number, number, number];

type StatDef = {
  key: string;
  en: string;
  zh: string;
  need: Need;
  step: number;
  percent?: boolean;
};

export type StatGroup = { title: string; stats: StatDef[] };

const BODY_QI_STEP = 10;
const SIX_STEP = 6;
const SECONDARY_STEP = 10;

export const STAT_GROUPS: StatGroup[] = [
  {
    title: bi("Attack", "攻击"),
    stats: [
      { key: "physPenetration", en: "Phy. Penetration", zh: "破体", need: [1, 3, 0, 6], step: BODY_QI_STEP },
      { key: "qiPenetration", en: "Qi Penetration", zh: "破气", need: [1, 6, 0, 3], step: BODY_QI_STEP },
    ],
  },
  {
    title: bi("Defense", "防御"),
    stats: [
      { key: "physDefense", en: "Phy. Defense", zh: "御体", need: [0, 3, 1, 6], step: BODY_QI_STEP },
      { key: "qiDefense", en: "Qi Defense", zh: "御气", need: [0, 6, 1, 3], step: BODY_QI_STEP },
    ],
  },
  {
    title: bi("Hit", "命中"),
    stats: [
      { key: "force", en: "Force", zh: "力道", need: [1, 6, 0, 3], step: SIX_STEP },
      { key: "precision", en: "Precision", zh: "精妙", need: [6, 3, 0, 1], step: SIX_STEP },
      { key: "dexterity", en: "Dexterity", zh: "迅疾", need: [3, 1, 0, 6], step: SIX_STEP },
      { key: "sway", en: "Sway", zh: "动心", need: [3, 3, 0, 3], step: SIX_STEP },
    ],
  },
  {
    title: bi("Deflect", "化解"),
    stats: [
      { key: "resistance", en: "Resistance", zh: "卸力", need: [0, 3, 1, 6], step: SIX_STEP },
      { key: "parry", en: "Parry", zh: "拆招", need: [0, 6, 3, 1], step: SIX_STEP },
      { key: "dodge", en: "Dodge", zh: "闪避", need: [0, 1, 6, 3], step: SIX_STEP },
      { key: "poise", en: "Poise", zh: "守心", need: [0, 3, 3, 3], step: SIX_STEP },
    ],
  },
  {
    title: bi("Secondary Attribute", "次要属性"),
    stats: [
      { key: "stanceRecovery", en: "Stance Recovery", zh: "架势恢复", need: [0, 5, 0, 0], step: SECONDARY_STEP, percent: true },
      { key: "inhaleRecovery", en: "Inhale Recovery", zh: "提气恢复", need: [0, 0, 0, 5], step: SECONDARY_STEP, percent: true },
      { key: "attackSpeed", en: "Attack Speed", zh: "攻击速度", need: [0, 5, 0, 0], step: SECONDARY_STEP, percent: true },
      { key: "movementSpeed", en: "Movement Speed", zh: "移动速度", need: [0, 5, 0, 0], step: SECONDARY_STEP, percent: true },
      { key: "equipmentMastery", en: "Equipment Mastery", zh: "武具运用", need: [5, 0, 0, 0], step: SECONDARY_STEP, percent: true },
      { key: "castSpeed", en: "Cast Speed", zh: "施展速度", need: [0, 0, 0, 5], step: SECONDARY_STEP, percent: true },
      { key: "footingSteadiness", en: "Footing Steadiness", zh: "步伐稳健", need: [0, 0, 5, 0], step: SECONDARY_STEP, percent: true },
      { key: "qiBurst", en: "Qi Burst", zh: "引气冲关", need: [0, 0, 5, 0], step: SECONDARY_STEP, percent: true },
      { key: "breathControl", en: "Breath Control", zh: "调息吐纳", need: [0, 0, 0, 5], step: SECONDARY_STEP, percent: true },
      { key: "qiArtEfficacy", en: "Qi Art Efficacy", zh: "内功发挥", need: [5, 0, 0, 0], step: SECONDARY_STEP, percent: true },
    ],
  },
];

export const computeStat = (def: StatDef, stats: Record<string, number>): number => {
  let total = 0;
  QI_TYPES.forEach((qi, index) => {
    const per = def.need[index];
    if (per > 0) total += Math.floor((stats[qi.key] ?? 0) / per) * def.step;
  });
  return total;
};

export const formatStat = (def: StatDef, value: number): string => (def.percent ? `${value}%` : String(value));
