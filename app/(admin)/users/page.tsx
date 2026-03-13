"use client";

import { useEffect, useMemo, useState } from "react";
import GlassPage from "@/components/GlassPage";
import GlassCard from "@/components/GlassCard";
import { getUsers, UserItem } from "@/lib/users";

function getInitials(name: string) {
  const parts = name.trim().split(" ").filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0][0]?.toUpperCase() || "U";
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

function getStatusClasses(status?: string) {
  const value = (status || "").toLowerCase();

  if (value === "active") {
    return "bg-emerald-100 text-emerald-700";
  }

  if (value === "inactive") {
    return "bg-slate-200 text-slate-700";
  }

  if (value === "suspended") {
    return "bg-rose-100 text-rose-700";
  }

  return "bg-sky-100 text-sky-700";
}

export default function UsersPage() {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const loadUsers = async () => {
      try {
        setError("");
        const data = await getUsers();
        setUsers(data);
        setFilteredUsers(data);
      } catch (err: unknown) {
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("Failed to load users");
        }
      } finally {
        setLoading(false);
      }
    };

    loadUsers();
  }, []);

  useEffect(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) {
      setFilteredUsers(users);
      return;
    }

    setFilteredUsers(
      users.filter((user) => {
        return (
          user.full_name?.toLowerCase().includes(keyword) ||
          user.email?.toLowerCase().includes(keyword) ||
          user.phone?.toLowerCase().includes(keyword) ||
          user.status?.toLowerCase().includes(keyword)
        );
      })
    );
  }, [search, users]);

  const totalUsers = useMemo(() => users.length, [users]);

  const activeUsers = useMemo(
    () =>
      users.filter((user) => (user.status || "").toLowerCase() === "active")
        .length,
    [users]
  );

  const inactiveUsers = useMemo(
    () =>
      users.filter((user) => (user.status || "").toLowerCase() === "inactive")
        .length,
    [users]
  );

  if (loading) {
    return (
      <GlassPage title="Users" subtitle="Manage registered users from backend data">
        <GlassCard>
          <p className="text-slate-600">Loading users...</p>
        </GlassCard>
      </GlassPage>
    );
  }

  if (error) {
    return (
      <GlassPage title="Users" subtitle="Manage registered users from backend data">
        <GlassCard className="border-red-200 bg-red-50/80">
          <p className="text-red-600">{error}</p>
        </GlassCard>
      </GlassPage>
    );
  }

  return (
    <GlassPage title="Users" subtitle="Manage registered users from backend data">
      <div className="space-y-6">
        <section className="grid gap-5 md:grid-cols-3">
          <GlassCard>
            <p className="text-sm font-medium text-slate-500">Total Users</p>
            <h3 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
              {totalUsers}
            </h3>
            <p className="mt-2 text-xs text-slate-500">All registered accounts</p>
          </GlassCard>

          <GlassCard>
            <p className="text-sm font-medium text-slate-500">Active Users</p>
            <h3 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
              {activeUsers}
            </h3>
            <p className="mt-2 text-xs text-slate-500">Currently active accounts</p>
          </GlassCard>

          <GlassCard>
            <p className="text-sm font-medium text-slate-500">Inactive Users</p>
            <h3 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
              {inactiveUsers}
            </h3>
            <p className="mt-2 text-xs text-slate-500">Accounts needing review</p>
          </GlassCard>
        </section>

        <section className="grid gap-6 xl:grid-cols-4">
          <GlassCard className="xl:col-span-3">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal-700">
                  Admin
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
                  User Management
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                  Search and review user information synced from backend data.
                </p>
              </div>

              <div className="w-full max-w-sm">
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by name, email, phone, or status"
                  className="w-full rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-teal-300 focus:ring-2 focus:ring-teal-100"
                />
              </div>
            </div>

            <div className="mt-6 overflow-x-auto">
              <table className="min-w-full border-separate border-spacing-y-2">
                <thead>
                  <tr className="text-left text-sm text-slate-500">
                    <th className="px-4 py-2 font-medium">User</th>
                    <th className="px-4 py-2 font-medium">Email</th>
                    <th className="px-4 py-2 font-medium">Phone</th>
                    <th className="px-4 py-2 font-medium">Status</th>
                    <th className="px-4 py-2 font-medium">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredUsers.length > 0 ? (
                    filteredUsers.map((user) => (
                      <tr
                        key={user.id}
                        className="rounded-2xl bg-white/70 shadow-[0_4px_14px_rgba(15,23,42,0.04)]"
                      >
                        <td className="rounded-l-2xl px-4 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-teal-700 to-cyan-600 text-sm font-semibold text-white">
                              {getInitials(user.full_name || "User")}
                            </div>

                            <div className="min-w-0">
                              <p className="truncate font-medium text-slate-900">
                                {user.full_name || "Unnamed User"}
                              </p>
                              <p className="truncate text-xs text-slate-500">
                                ID: {user.id}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-4 text-sm text-slate-700">
                          {user.email || "-"}
                        </td>

                        <td className="px-4 py-4 text-sm text-slate-700">
                          {user.phone || "-"}
                        </td>

                        <td className="px-4 py-4">
                          <span
                            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusClasses(
                              user.status
                            )}`}
                          >
                            {user.status || "unknown"}
                          </span>
                        </td>

                        <td className="rounded-r-2xl px-4 py-4">
                          <button className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50">
                            View Details
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-sm text-slate-500">
                        No users found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </GlassCard>

          <GlassCard>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal-700">
              Summary
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
              User Notes
            </h2>

            <div className="mt-5 space-y-4">
              <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-4">
                <p className="text-sm font-medium text-slate-500">Data Source</p>
                <p className="mt-2 font-semibold text-slate-900">
                  FastAPI admin users endpoint
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-4">
                <p className="text-sm font-medium text-slate-500">Search</p>
                <p className="mt-2 font-semibold text-slate-900">
                  Filter users instantly on the page
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-4">
                <p className="text-sm font-medium text-slate-500">Next CRUD Step</p>
                <p className="mt-2 font-semibold text-slate-900">
                  Add edit drawer for status, role, and profile details
                </p>
              </div>
            </div>
          </GlassCard>
        </section>
      </div>
    </GlassPage>
  );
}