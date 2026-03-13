import { apiFetch } from "./api";

export type AdminProfile = {
  id: string;
  email: string;
  full_name?: string;
  avatar_url?: string;
  role?: string;
};

type LoginResponse = {
  access_token: string;
  token_type?: string;
  admin?: AdminProfile;
};

const TOKEN_KEY = "token";
const ADMIN_KEY = "admin";

export async function loginAdmin(email: string, password: string) {
  const data = await apiFetch<LoginResponse>("/api/v1/admin/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

  if (!data.access_token) {
    throw new Error("Login failed");
  }

  localStorage.setItem(TOKEN_KEY, data.access_token);

  if (data.admin) {
    localStorage.setItem(ADMIN_KEY, JSON.stringify(data.admin));
  }

  return data;
}

export function logoutAdmin() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(ADMIN_KEY);
}

export function getToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function getAdminProfile(): AdminProfile | null {
  if (typeof window === "undefined") return null;

  const raw = localStorage.getItem(ADMIN_KEY);
  if (!raw) return null;

  try {
    return JSON.parse(raw) as AdminProfile;
  } catch {
    return null;
  }
}

export function isLoggedIn() {
  return !!getToken();
}