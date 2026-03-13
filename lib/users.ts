import { apiFetch } from "./api";

export type UserItem = {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  status: string;
};

export async function getUsers(): Promise<UserItem[]> {
  const data = await apiFetch<any[]>("/api/v1/admin/users", {
    method: "GET",
  });

  return data.map((user) => ({
    id: user.id ?? "",
    full_name: user.full_name ?? "",
    email: user.email ?? "",
    phone: user.phone ?? "",
    status: user.status ?? "active",
  }));
}