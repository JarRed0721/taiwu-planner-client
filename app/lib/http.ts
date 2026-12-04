import axios from "axios";

export const API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:4000";

export const http = axios.create({
  baseURL: `${API_BASE}/api`,
  withCredentials: true,
  timeout: 70000,
});

export function errorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { error?: string } | undefined;
    if (data?.error) return data.error;
    if (error.code === "ECONNABORTED") return "The server took too long to answer. Try again in a moment.";
    if (!error.response) return "Cannot reach the server. Check your connection and try again.";
  }
  return "Something went wrong. Please try again.";
}
