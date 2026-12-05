import { http } from "@/app/lib/http";

export type SaveSummary = {
  count: number;
  saved: boolean;
};

export type SavedBuild = {
  id: number;
  title: string;
  updatedAt: string;
  savedAt: string;
  ownerId: number;
  ownerUsername: string;
  ownerDisplayName: string | null;
};

export const fetchSaveSummary = async (buildId: number): Promise<SaveSummary> => {
  const { data } = await http.get(`/builds/${buildId}/saves`);
  return data;
};

export const fetchSavedBuilds = async (userId: number): Promise<SavedBuild[]> => {
  const { data } = await http.get(`/users/${userId}/saved-builds`);
  return data;
};

export const addSavedBuild = async (userId: number, buildId: number) => {
  await http.post(`/users/${userId}/saved-builds/${buildId}`);
};

export const removeSavedBuild = async (userId: number, buildId: number) => {
  await http.delete(`/users/${userId}/saved-builds/${buildId}`);
};
