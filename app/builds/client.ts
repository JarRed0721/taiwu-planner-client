import { http } from "@/app/lib/http";

export type BuildItemInput = { itemRef: string; slot: string };

export type BuildInput = {
  title: string;
  description: string;
  sect?: string | null;
  baseStats: Record<string, number>;
  items: BuildItemInput[];
};

export type Build = {
  id: number;
  ownerId: number;
  title: string;
  description: string;
  sect: string | null;
  baseStats: Record<string, number>;
  createdAt: string;
  updatedAt: string;
  owner: { id: number; username: string; displayName: string | null };
  items: BuildItemInput[];
};

export const fetchBuild = async (id: number): Promise<Build> => {
  const { data } = await http.get(`/builds/${id}`);
  return data;
};

export const createBuild = async (input: BuildInput): Promise<Build> => {
  const { data } = await http.post("/builds", input);
  return data;
};

export const updateBuild = async (id: number, input: BuildInput): Promise<Build> => {
  const { data } = await http.put(`/builds/${id}`, input);
  return data;
};

export const deleteBuild = async (id: number) => {
  await http.delete(`/builds/${id}`);
};

export const fetchBuildsByOwner = async (userId: number): Promise<Build[]> => {
  const { data } = await http.get(`/users/${userId}/builds`);
  return data;
};

export type BuildSummary = {
  id: number;
  title: string;
  description: string;
  sect: string | null;
  createdAt: string;
  updatedAt: string;
  ownerId: number;
  ownerUsername: string;
  ownerDisplayName: string | null;
  itemCount: number;
  saveCount: number;
};

export type BuildSearchParams = {
  q?: string;
  sort?: string;
  page?: string;
  limit?: string;
};

export type BuildSearchResult = {
  builds: BuildSummary[];
  total: number;
  page: number;
  limit: number;
};

export const searchBuilds = async (params: BuildSearchParams): Promise<BuildSearchResult> => {
  const clean = Object.fromEntries(Object.entries(params).filter(([, value]) => value));
  const { data } = await http.get("/builds", { params: clean });
  return data;
};

export type ItemBuild = {
  id: number;
  title: string;
  updatedAt: string;
  ownerId: number;
  ownerUsername: string;
  ownerDisplayName: string | null;
  saveCount: number;
};

export const fetchBuildsUsingItem = async (
  itemId: string,
): Promise<{ builds: ItemBuild[]; total: number }> => {
  const { data } = await http.get(`/game/items/${encodeURIComponent(itemId)}/builds`);
  return data;
};
