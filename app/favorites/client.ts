import { http } from "@/app/lib/http";

export type FavoriteSummary = {
  count: number;
  favorited: boolean;
};

export type FavoriteItem = {
  itemRef: string;
  kind: string | null;
  name: string | null;
  createdAt: string;
};

export const fetchFavoriteSummary = async (itemId: string): Promise<FavoriteSummary> => {
  const { data } = await http.get(`/game/items/${encodeURIComponent(itemId)}/favorites`);
  return data;
};

export const fetchFavoriteItems = async (userId: number): Promise<FavoriteItem[]> => {
  const { data } = await http.get(`/users/${userId}/favorite-items`);
  return data;
};

export const addFavoriteItem = async (userId: number, itemId: string) => {
  await http.post(`/users/${userId}/favorite-items/${encodeURIComponent(itemId)}`);
};

export const removeFavoriteItem = async (userId: number, itemId: string) => {
  await http.delete(`/users/${userId}/favorite-items/${encodeURIComponent(itemId)}`);
};
