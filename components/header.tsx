"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { getAdminProfile, logoutAdmin } from "@/lib/auth";

type Props = {
  title: string;
  subtitle?: string;
};

export default function Header({
  title,
  subtitle = "Manage HADI application content and settings",
}: Props) {
  const router = useRouter();
  const admin = getAdminProfile();

  const initials = useMemo(() => {
    const name = admin?.full_name?.trim();
    if (!name) return "A";

    const parts = name.split(" ").filter(Boolean);
    if (parts.length === 1) return parts[0][0]?.toUpperCase() || "A";

    return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
  }, [admin?.full_name]);

  const handleLogout = () => {
    logoutAdmin();
    router.push("/login");
  };

  return (
    <header className="sticky top-0 z-20 px-6 pt-6 md:px-8">
      <div className="rounded-[30px] border border-slate-200/80 bg-white/80 shadow-[0_12px_35px_rgba(15,23,42,0.06)] backdrop-blur-xl">
        <div className="flex flex-col gap-5 px-6 py-5 md:px-8">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <h1 className="text-3xl font-semibold tracking-tight text-slate-900 md:text-4xl">
                {title}
              </h1>
              <p className="mt-1.5 text-sm text-slate-500 md:text-base">
                {subtitle}
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative min-w-[240px]">
                <input
                  type="text"
                  placeholder="Search"
                  className="w-full rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 pl-11 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-teal-300 focus:ring-2 focus:ring-teal-100"
                />
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M8.5 3a5.5 5.5 0 014.36 8.85l3.64 3.65a1 1 0 01-1.41 1.41l-3.65-3.64A5.5 5.5 0 118.5 3zm0 2a3.5 3.5 0 100 7 3.5 3.5 0 000-7z"
                      clipRule="evenodd"
                    />
                  </svg>
                </span>
              </div>

              <button
                type="button"
                className="flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white/90 text-slate-500 shadow-sm transition hover:bg-slate-50 hover:text-slate-700"
                aria-label="Notifications"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path d="M10 2a4 4 0 00-4 4v1.586A2 2 0 015.414 9L4.707 9.707A1 1 0 005.414 11h9.172a1 1 0 00.707-1.707L14.586 9A2 2 0 0114 7.586V6a4 4 0 00-4-4z" />
                  <path d="M8 14a2 2 0 104 0H8z" />
                </svg>
              </button>

              <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white/90 px-3 py-2 shadow-sm">
                {admin?.avatar_url ? (
                  <img
                    src={admin.avatar_url}
                    alt={admin.full_name || "Admin"}
                    className="h-11 w-11 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-teal-700 to-cyan-600 text-sm font-semibold text-white">
                    {initials}
                  </div>
                )}

                <div className="hidden min-w-0 sm:block">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {admin?.full_name || "Admin Staff"}
                  </p>
                  <p className="truncate text-xs text-slate-500">
                    {admin?.role || "Administrator"}
                  </p>
                </div>
              </div>

              <button
                onClick={handleLogout}
                className="rounded-2xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white shadow-[0_10px_20px_rgba(15,118,110,0.18)] transition hover:bg-teal-800"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}