import { apiFetch } from "./api";
import { getToken } from "./auth";

export type UserItem = {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  status: string;
};

export async function getUsers(): Promise<UserItem[]> {
  const token = getToken();

  const response = await apiFetch("/api/v1/admin/users", {
    method: "GET",
    token,
  });

  if (!response.ok) {
    throw new Error(response.data?.detail || "Failed to fetch users");
  }

  return response.data;
}