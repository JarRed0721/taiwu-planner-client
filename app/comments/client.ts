import { http } from "@/app/lib/http";

export const findCommentsForBuild = async (buildId: string) => {
  const { data } = await http.get(`/builds/${buildId}/comments`);
  return data;
};
