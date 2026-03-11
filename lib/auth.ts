import { apiFetch } from "./api";

const TOKEN_KEY = "admin_token";
const USER_KEY = "admin_user";

type LoginResult = {
  success: boolean;
  message?: string;
};

export function isAuthenticated(): boolean {
  if (typeof window === "undefined") return false;
  return !!localStorage.getItem(TOKEN_KEY);
}

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function logoutAdmin() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export async function loginAdmin(
  email: string,
  password: string
): Promise<LoginResult> {
  if (typeof window === "undefined") {
    return { success: false, message: "Window not available" };
  }

  const useDemoLogin = false;

  if (useDemoLogin) {
    if (email === "admin@hadi.com" && password === "123456") {
      localStorage.setItem(TOKEN_KEY, "demo-token");
      localStorage.setItem(
        USER_KEY,
        JSON.stringify({
          email,
          role: "admin",
          name: "HADI Administrator",
        })
      );
      return { success: true };
    }

    return { success: false, message: "Invalid email or password" };
  }

  const response = await apiFetch("/api/v1/admin/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    return {
      success: false,
      message: response.data?.detail || "Login failed",
    };
  }

  const accessToken =
    response.data?.access_token || response.data?.token || null;

  if (!accessToken) {
    return { success: false, message: "Token not returned by backend" };
  }

  localStorage.setItem(TOKEN_KEY, accessToken);
  localStorage.setItem(
    USER_KEY,
    JSON.stringify(response.data?.user || { email, role: "admin" })
  );

  return { success: true };
}