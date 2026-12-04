import { http } from "@/app/lib/http";

export type GameItemSummary = {
  id: string;
  kind: string;
  name: string;
  grade?: number;
  gradeLabel?: string;
  [key: string]: unknown;
};

export type GameSearchResult = {
  items: GameItemSummary[];
  total: number;
  page: number;
  limit: number;
};

export const searchGame = async (criteria: string): Promise<GameSearchResult> => {
  const { data } = await http.get("/game/search", { params: { criteria } });
  return data;
};

export const fetchGameItem = async (id: string) => {
  const { data } = await http.get(`/game/items/${id}`);
  return data;
};

export const fetchGameMeta = async () => {
  const { data } = await http.get("/game/meta");
  return data;
};
