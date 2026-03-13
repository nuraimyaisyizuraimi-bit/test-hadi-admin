import { apiFetch } from "./api";

export type DashboardStats = {
  totalUsers: number;
  totalMosques: number;
  totalRestaurants: number;
  notificationsSent: number;
};

export async function getDashboardStats(): Promise<DashboardStats> {
  const data = await apiFetch<any>("/api/v1/admin/analytics", {
    method: "GET",
  });

  return {
    totalUsers: data.total_users ?? 0,
    totalMosques: data.total_mosques ?? 0,
    totalRestaurants: data.total_halal_restaurants ?? 0,
    notificationsSent: data.total_notifications ?? 0,
  };
}