import { apiFetch } from "./api";

export type HalalRestaurantItem = {
  id?: string;
  name: string;
  address: string;
  status?: string;
};

export async function getHalalRestaurants(): Promise<HalalRestaurantItem[]> {
  return apiFetch<HalalRestaurantItem[]>("/api/v1/admin/halal-restaurants");
}