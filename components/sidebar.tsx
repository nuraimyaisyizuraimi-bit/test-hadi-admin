"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const menuItems = [
  { name: "Dashboard", href: "/dashboard" },
  { name: "Analytics", href: "/analytics" },
  { name: "Users", href: "/users" },
  { name: "Mosques", href: "/mosques" },
  { name: "Halal Restaurants", href: "/halalrestaurants" },
  { name: "Hijri Calendar", href: "/hijricalendar" },
  { name: "Notifications", href: "/notifications" },
  { name: "Policies", href: "/policies" },
  { name: "Security", href: "/security" },
  { name: "Settings", href: "/settings" },
  { name: "App Config", href: "/appconfig" },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-full bg-slate-900 text-white md:min-h-screen md:w-72">
      <div className="border-b border-slate-800 px-6 py-5">
        <h2 className="text-2xl font-bold">HADI Admin</h2>
        <p className="mt-1 text-sm text-slate-400">Management Dashboard</p>
      </div>

      <nav className="space-y-2 p-4">
        {menuItems.map((item) => {
          const active = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`block rounded-xl px-4 py-3 text-sm transition ${
                active
                  ? "bg-white font-semibold text-slate-900"
                  : "text-slate-200 hover:bg-slate-800"
              }`}
            >
              {item.name}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}