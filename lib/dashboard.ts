import { apiFetch } from "./api";
import { getToken } from "./auth";

export type DashboardStats = {
  total_users: number;
  total_mosques: number;
  total_halal_restaurants: number;
  total_notifications: number;
};

export async function getDashboardStats(): Promise<DashboardStats> {
  const token = getToken();

  const response = await apiFetch("/api/v1/admin/dashboard/stats", {
    method: "GET",
    token,
  });

  if (!response.ok) {
    throw new Error(response.data?.detail || "Failed to fetch dashboard stats");
  }

  return response.data;
}