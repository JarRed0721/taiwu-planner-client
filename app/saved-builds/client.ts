import { http } from "@/app/lib/http";

export const findSavedBuilds = async (userId: string) => {
  const { data } = await http.get(`/users/${userId}/saved-builds`);
  return data;
};
