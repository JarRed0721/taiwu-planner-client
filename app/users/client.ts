import { http } from "@/app/lib/http";

export type User = {
  id: number;
  username: string;
  displayName: string | null;
  email?: string | null;
  phone?: string | null;
  role: "USER" | "ADMIN";
  isBanned?: boolean;
  createdAt: string;
};

export type SignupInput = {
  username: string;
  password: string;
  displayName?: string;
  email?: string;
};

export const signup = async (input: SignupInput): Promise<User> => {
  const { data } = await http.post("/users/signup", input);
  return data;
};

export const signin = async (username: string, password: string): Promise<User> => {
  const { data } = await http.post("/users/signin", { username, password });
  return data;
};

export const signout = async () => {
  await http.post("/users/signout");
};

export const fetchCurrentUser = async (): Promise<User | null> => {
  const { data } = await http.get("/users/current");
  return data;
};

export type UserProfile = User & {
  userProfile: { favoriteSect: string | null; bio: string | null } | null;
  adminProfile: { adminSince: string } | null;
};

export type ProfileInput = {
  displayName: string;
  email: string;
  bio: string;
};

export const fetchUserProfile = async (userId: number): Promise<UserProfile> => {
  const { data } = await http.get(`/users/${userId}`);
  return data;
};

export const updateUserProfile = async (userId: number, input: ProfileInput): Promise<UserProfile> => {
  const { data } = await http.put(`/users/${userId}`, input);
  return data;
};

export type AdminUserRow = {
  id: number;
  username: string;
  displayName: string | null;
  email: string | null;
  role: "USER" | "ADMIN";
  isBanned: boolean;
  createdAt: string;
  buildCount: number;
};

export const fetchAllUsers = async (): Promise<AdminUserRow[]> => {
  const { data } = await http.get("/users");
  return data;
};

export const updateUserRole = async (userId: number, role: "USER" | "ADMIN"): Promise<User> => {
  const { data } = await http.put(`/users/${userId}/role`, { role });
  return data;
};

export const updateUserBan = async (userId: number, isBanned: boolean): Promise<User> => {
  const { data } = await http.put(`/users/${userId}/ban`, { isBanned });
  return data;
};

export const deleteUser = async (userId: number) => {
  await http.delete(`/users/${userId}`);
};
