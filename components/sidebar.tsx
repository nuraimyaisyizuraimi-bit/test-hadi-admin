"use client";

import Link from "next/link";
import { useMemo } from "react";
import { usePathname } from "next/navigation";
import { getAdminProfile } from "@/lib/auth";

const menuItems = [
  { name: "Dashboard", href: "/dashboard" },
  { name: "Analytics", href: "/analytics" },
  { name: "Users", href: "/users" },
  { name: "Mosques", href: "/mosques" },
  { name: "Halal Restaurants", href: "/halalrestaurants" },
  { name: "Hijri Calendar", href: "/hijri-calendar" },
  { name: "Notifications", href: "/notifications" },
  { name: "Policies", href: "/policies" },
  { name: "Security", href: "/security" },
  { name: "Settings", href: "/settings" },
  { name: "App Config", href: "/app-config" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const admin = getAdminProfile();

  const initials = useMemo(() => {
    const name = admin?.full_name?.trim();
    if (!name) return "A";

    const parts = name.split(" ").filter(Boolean);
    if (parts.length === 1) return parts[0][0]?.toUpperCase() || "A";

    return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
  }, [admin?.full_name]);

  return (
    <aside className="flex min-h-screen w-[260px] flex-col bg-gradient-to-b from-teal-900 via-teal-800 to-cyan-800 text-white shadow-[8px_0_30px_rgba(15,23,42,0.08)]">
      <div className="px-6 pb-6 pt-8">
        <div className="rounded-[28px] border border-white/10 bg-white/10 px-5 py-5 backdrop-blur-sm">
          <h2 className="text-3xl font-semibold tracking-tight text-white">
            HADI Admin
          </h2>
          <p className="mt-2 text-sm text-white/70">Management Dashboard</p>
        </div>
      </div>

      <div className="px-6">
        <div className="h-px bg-white/15" />
      </div>

      <nav className="flex-1 space-y-2 px-4 py-6">
        {menuItems.map((item) => {
          const active =
            pathname === item.href || pathname.startsWith(item.href + "/");

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`block rounded-2xl px-4 py-3 text-sm font-medium transition-all duration-200 ${
                active
                  ? "bg-white/20 text-white shadow-[0_10px_20px_rgba(0,0,0,0.10)]"
                  : "text-white/75 hover:bg-white/10 hover:text-white"
              }`}
            >
              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto border-t border-white/10 px-5 py-5">
        <div className="flex items-center gap-3 rounded-2xl bg-white/10 p-3 backdrop-blur-sm">
          {admin?.avatar_url ? (
            <img
              src={admin.avatar_url}
              alt={admin.full_name || "Admin"}
              className="h-11 w-11 rounded-full object-cover ring-2 ring-white/15"
            />
          ) : (
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white/20 text-sm font-semibold text-white">
              {initials}
            </div>
          )}

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">
              {admin?.full_name || "Admin Staff"}
            </p>
            <p className="truncate text-xs text-white/70">
              {admin?.role || "Administrator"}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}