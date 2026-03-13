import { apiFetch } from "./api";

export type MosqueItem = {
  id: string;
  name: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  created_at?: string;
};

export async function getMosques(): Promise<MosqueItem[]> {
  const data = await apiFetch<any[]>("/api/v1/admin/mosques", {
    method: "GET",
  });

  return data.map((mosque) => ({
    id: mosque.id ?? "",
    name: mosque.name ?? "",
    address: mosque.address ?? "",
    latitude: mosque.latitude ?? null,
    longitude: mosque.longitude ?? null,
    created_at: mosque.created_at,
  }));
}

export async function createMosque(
  payload: Omit<MosqueItem, "id" | "created_at">
): Promise<MosqueItem> {
  const data = await apiFetch<any>("/api/v1/admin/mosques", {
    method: "POST",
    body: JSON.stringify(payload),
  });

  return {
    id: data.id ?? "",
    name: data.name ?? payload.name,
    address: data.address ?? payload.address,
    latitude: data.latitude ?? payload.latitude ?? null,
    longitude: data.longitude ?? payload.longitude ?? null,
    created_at: data.created_at,
  };
}