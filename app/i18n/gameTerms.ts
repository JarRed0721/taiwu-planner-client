import { bi } from "@/app/i18n/labels";

const SECTS: Record<string, string> = {
  "无门无派": "No sect",
  "少林派": "Shaolin",
  "峨眉派": "Emei",
  "百花谷": "Baihua Valley",
  "武当派": "Wudang",
  "元山派": "Yuanshan",
  "狮相门": "Shixiang Gate",
  "然山派": "Ranshan",
  "璇女派": "Xuannv",
  "铸剑山庄": "Zhujian Manor",
  "空桑派": "Kongsang",
  "金刚宗": "Jingang Sect",
  "五仙教": "Wuxian Sect",
  "界青门": "Jieqing Gate",
  "伏龙坛": "Fulong Altar",
  "血犼教": "Xuehou Sect",
};

const SKILL_TYPES: Record<string, string> = {
  "内功": "Inner art",
  "身法": "Movement",
  "绝技": "Special",
  "拳掌": "Fist and palm",
  "指法": "Finger",
  "腿法": "Leg",
  "暗器": "Hidden weapon",
  "剑法": "Sword",
  "刀法": "Blade",
  "长兵": "Polearm",
  "奇门": "Unorthodox",
  "软兵": "Soft weapon",
  "御射": "Archery",
  "乐器": "Instrument",
};

const WEAPON_TYPES: Record<string, string> = {
  "机关": "Mechanism",
  "掌套": "Glove",
  "长兵": "Polearm",
  "拂尘": "Whisk",
  "对刺": "Paired stabbers",
  "瑶琴": "Zither",
  "短杵": "Short pestle",
  "令符": "Token",
  "神兵": "Divine weapon",
  "剑": "Sword",
  "针匣": "Needle case",
  "长鞭": "Whip",
  "动物": "Animal",
  "刀": "Blade",
  "毒砂": "Poison sand",
  "暗器": "Hidden weapon",
  "箫笛": "Flute",
  "药霜": "Medicine frost",
};

const CATEGORIES: Record<string, [string, string]> = {
  attack: ["Attack", "攻击"],
  neigong: ["Inner art", "内功"],
  movement: ["Movement", "身法"],
  special: ["Special", "绝技"],
};

const SLOTS: Record<string, [string, string]> = {
  head: ["Head", "头部"],
  body: ["Body", "身躯"],
  hands: ["Hands", "手部"],
  feet: ["Feet", "足部"],
};

const KINDS: Record<string, [string, string]> = {
  skill: ["Skill", "功法"],
  weapon: ["Weapon", "武器"],
  armor: ["Armor", "护具"],
  accessory: ["Accessory", "饰品"],
  origin: ["Origin", "出身"],
};

const ELEMENTS: Record<string, string> = {
  "混元": "Hunyuan",
  "金刚": "Jingang",
  "紫霞": "Zixia",
  "玄阴": "Xuanyin",
  "纯阳": "Chunyang",
  "归元": "Guiyuan",
};

export const ELEMENT_COLORS: Record<string, string> = {
  "混元": "#6b7280",
  "金刚": "#b8912f",
  "紫霞": "#8e44ad",
  "玄阴": "#4f86c6",
  "纯阳": "#c0392b",
  "归元": "#3f9142",
};

const fromMap = (map: Record<string, string>, zh: string) => (map[zh] ? bi(map[zh], zh) : zh);
const fromPairs = (map: Record<string, [string, string]>, key: string) =>
  map[key] ? bi(map[key][0], map[key][1]) : key;

export const sectLabel = (zh: string) => fromMap(SECTS, zh);
export const skillTypeLabel = (zh: string) => fromMap(SKILL_TYPES, zh);
export const weaponTypeLabel = (zh: string) => fromMap(WEAPON_TYPES, zh);
export const elementLabel = (zh: string) => fromMap(ELEMENTS, zh);
export const categoryLabel = (key: string) => fromPairs(CATEGORIES, key);
export const slotLabel = (key: string) => fromPairs(SLOTS, key);
export const kindLabel = (key: string) => fromPairs(KINDS, key);

const FIELDS: Record<string, [string, string]> = {
  gridCost: ["Grid cost", "占格"],
  fiveElements: ["Element", "五行"],
  sect: ["Sect", "门派"],
  type: ["Type", "类型"],
  category: ["Category", "分类"],
  slot: ["Slot", "部位"],
  subtype: ["Subtype", "子类"],
  material: ["Material", "材质"],
  weaponType: ["Weapon type", "武器类型"],
  value: ["Value", "价值"],
  weight: ["Weight", "重量"],
  attackTime: ["Attack time", "攻速"],
  armorBreak: ["Armor break", "破甲"],
  toughness: ["Toughness", "坚韧"],
  switchCharge: ["Switch charge", "切换蓄力"],
  pursuitChance: ["Pursuit chance", "追击几率"],
  bodyBreak: ["Body break", "破体"],
  qiBreak: ["Qi break", "破气"],
  bladeBreak: ["Blade break", "卸刃"],
  outerReduction: ["Outer reduction", "外伤减免"],
  innerReduction: ["Inner reduction", "内伤减免"],
  bodyDefense: ["Body defense", "御体"],
  qiDefense: ["Qi defense", "御气"],
  practiceType: ["Practice type", "修习类型"],
  totalHit: ["Total hit", "总命中"],
  penetrate: ["Penetrate", "穿透"],
  baseInnerRatio: ["Base inner ratio", "基础内伤比例"],
  innerRatioRange: ["Inner ratio range", "内伤比例浮动"],
  distanceAddition: ["Distance addition", "距离加成"],
  weaponDurableCost: ["Weapon durability cost", "武器耐久消耗"],
  mobilityCost: ["Mobility cost", "身法消耗"],
  breathStanceCost: ["Breath and stance cost", "气架消耗"],
  prepareProgress: ["Prepare progress", "准备进度"],
  equipmentBreakOdds: ["Equipment break odds", "装备损坏几率"],
};

export const fieldLabel = (key: string) => (FIELDS[key] ? bi(FIELDS[key][0], FIELDS[key][1]) : key);
