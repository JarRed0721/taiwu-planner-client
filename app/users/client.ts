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
