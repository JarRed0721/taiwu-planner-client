import { http } from "@/app/lib/http";

export type GameItemSummary = {
  id: string;
  kind: string;
  name: string;
  grade?: number;
  gradeLabel?: string;
  sect?: string;
  type?: string;
  category?: string;
  fiveElements?: string;
  slot?: string;
  subtype?: string;
  weaponType?: string;
  [key: string]: unknown;
};

export type GameSearchResult = {
  items: GameItemSummary[];
  total: number;
  page: number;
  limit: number;
};

export type GameSearchParams = {
  criteria?: string;
  kind?: string;
  sect?: string;
  type?: string;
  category?: string;
  grade?: string;
  slot?: string;
  page?: string;
  limit?: string;
};

export type GameMeta = {
  sects: string[];
  skillTypes: string[];
  skillCategories: string[];
  weaponTypes: string[];
  armorSlots: string[];
  grades: { grade: number; label: string }[];
};

export type GameItem = Record<string, unknown> & {
  id: string;
  kind: string;
  name: string;
};

export const searchGame = async (params: GameSearchParams): Promise<GameSearchResult> => {
  const clean = Object.fromEntries(Object.entries(params).filter(([, value]) => value));
  const { data } = await http.get("/game/search", { params: clean });
  return data;
};

export const fetchGameItem = async (id: string): Promise<GameItem> => {
  const { data } = await http.get(`/game/items/${encodeURIComponent(id)}`);
  return data;
};

export const fetchGameMeta = async (): Promise<GameMeta> => {
  const { data } = await http.get("/game/meta");
  return data;
};
