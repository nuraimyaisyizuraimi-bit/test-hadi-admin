"use client";

import { useRouter, usePathname } from "next/navigation";
import { logoutAdmin } from "@/lib/auth";

function getTitle(pathname: string) {
  const map: Record<string, string> = {
    "/dashboard": "Dashboard",
    "/analytics": "Analytics",
    "/users": "Users",
    "/mosques": "Mosques",
    "/halalrestaurants": "Halal Restaurants",
    "/hijricalendar": "Hijri Calendar",
    "/notifications": "Notifications",
    "/policies": "Policies",
    "/security": "Security",
    "/settings": "Settings",
    "/appconfig": "App Config",
  };

  return map[pathname] || "Admin Panel";
}

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = () => {
    logoutAdmin();
    router.push("/login");
  };

  return (
    <header className="flex items-center justify-between border-b bg-white px-4 py-4 md:px-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">
          {getTitle(pathname)}
        </h1>
        <p className="text-sm text-slate-500">
          Manage HADI application content and settings
        </p>
      </div>

      <button
        onClick={handleLogout}
        className="rounded-lg bg-red-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-600"
      >
        Logout
      </button>
    </header>
  );
}