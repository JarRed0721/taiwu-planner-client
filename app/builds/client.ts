import { http } from "@/app/lib/http";

export const findBuilds = async (params: Record<string, string> = {}) => {
  const { data } = await http.get("/builds", { params });
  return data;
};

export const findBuildById = async (buildId: string) => {
  const { data } = await http.get(`/builds/${buildId}`);
  return data;
};
