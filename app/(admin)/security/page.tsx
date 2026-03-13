"use client";

import { useEffect, useMemo, useState } from "react";
import GlassPage from "@/components/GlassPage";
import GlassCard from "@/components/GlassCard";
import GlassStatCard from "@/components/GlassStatCard";

type AdminUser = {
  id: string;
  full_name: string;
  email: string;
  role: string;
  avatar_url?: string;
  status?: string;
};

type SecurityConfig = {
  two_factor_enabled: boolean;
  session_timeout_minutes: number;
  password_rotation_days: number;
  login_alerts_enabled: boolean;
};

type SecuritySummary = {
  total_admins: number;
  failed_logins_last_7_days: number;
  two_factor_status: string;
};

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000";

const defaultConfig: SecurityConfig = {
  two_factor_enabled: true,
  session_timeout_minutes: 60,
  password_rotation_days: 90,
  login_alerts_enabled: true,
};

const defaultSummary: SecuritySummary = {
  total_admins: 0,
  failed_logins_last_7_days: 0,
  two_factor_status: "Enabled",
};

function getInitials(name: string) {
  const parts = name.trim().split(" ").filter(Boolean);
  if (parts.length === 0) return "A";
  if (parts.length === 1) return parts[0][0]?.toUpperCase() || "A";
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

function getRoleClasses(role?: string) {
  const value = (role || "").toLowerCase();

  if (value === "super_admin") {
    return "bg-rose-100 text-rose-700";
  }

  if (value === "admin") {
    return "bg-sky-100 text-sky-700";
  }

  if (value === "editor") {
    return "bg-amber-100 text-amber-700";
  }

  return "bg-slate-200 text-slate-700";
}

export default function SecurityPage() {
  const [summary, setSummary] = useState<SecuritySummary>(defaultSummary);
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [config, setConfig] = useState<SecurityConfig>(defaultConfig);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");

  const getToken = () =>
    localStorage.getItem("token") || localStorage.getItem("admin_token");

  useEffect(() => {
    const fetchSecurityData = async () => {
      try {
        setLoading(true);
        setError("");

        const token = getToken();

        const [summaryRes, adminsRes, configRes] = await Promise.all([
          fetch(`${API_BASE_URL}/api/v1/admin/security/summary`, {
            headers: {
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
              Accept: "application/json",
            },
          }),
          fetch(`${API_BASE_URL}/api/v1/admin/security/admins`, {
            headers: {
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
              Accept: "application/json",
            },
          }),
          fetch(`${API_BASE_URL}/api/v1/admin/security/config`, {
            headers: {
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
              Accept: "application/json",
            },
          }),
        ]);

        const summaryData = await summaryRes.json();
        const adminsData = await adminsRes.json();
        const configData = await configRes.json();

        if (!summaryRes.ok) {
          throw new Error(summaryData.detail || "Failed to fetch security summary");
        }

        if (!adminsRes.ok) {
          throw new Error(adminsData.detail || "Failed to fetch admin access list");
        }

        if (!configRes.ok) {
          throw new Error(configData.detail || "Failed to fetch security config");
        }

        setSummary({
          ...defaultSummary,
          ...summaryData,
        });

        setAdmins(adminsData || []);

        setConfig({
          ...defaultConfig,
          ...configData,
        });
      } catch (err: unknown) {
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("Failed to load security data");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchSecurityData();
  }, []);

  const filteredAdmins = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) return admins;

    return admins.filter((admin) => {
      return (
        admin.full_name?.toLowerCase().includes(keyword) ||
        admin.email?.toLowerCase().includes(keyword) ||
        admin.role?.toLowerCase().includes(keyword) ||
        admin.status?.toLowerCase().includes(keyword)
      );
    });
  }, [admins, search]);

  const handleConfigChange = <K extends keyof SecurityConfig>(
    field: K,
    value: SecurityConfig[K]
  ) => {
    setConfig((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setMessage("");
      setError("");

      const token = getToken();

      const res = await fetch(`${API_BASE_URL}/api/v1/admin/security/config`, {
        method: "PUT",
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(config),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.detail || "Failed to save security settings");
      }

      setConfig({
        ...defaultConfig,
        ...data,
      });

      setMessage("Security settings updated successfully.");
    } catch (err: unknown) {
      if (err instanceof Error) {
        setMessage(err.message);
      } else {
        setMessage("Failed to save security settings");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <GlassPage
      title="Security"
      subtitle="Manage admin access, roles, and protection settings"
    >
      <div className="space-y-6">
        <section className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <GlassStatCard
            label="Admins"
            value={loading ? "..." : summary.total_admins}
            hint="Current admin access holders"
          />

          <GlassStatCard
            label="Failed Logins"
            value={loading ? "..." : summary.failed_logins_last_7_days}
            hint="Last 7 days"
          />

          <GlassStatCard
            label="2FA Status"
            value={loading ? "..." : summary.two_factor_status}
            hint="Admin protection"
          />
        </section>

        {loading ? (
          <GlassCard>
            <p className="text-slate-600">Loading security settings...</p>
          </GlassCard>
        ) : error ? (
          <GlassCard className="border-red-200 bg-red-50/80">
            <p className="text-red-600">{error}</p>
          </GlassCard>
        ) : (
          <>
            <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
              <GlassCard className="xl:col-span-2">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal-700">
                      Protection
                    </p>
                    <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
                      Security Controls
                    </h2>
                    <p className="mt-2 text-sm text-slate-500">
                      Configure authentication, admin protection, session behavior,
                      and security alerts for the HADI Admin Panel.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving}
                    className="rounded-2xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white shadow-[0_10px_20px_rgba(15,118,110,0.18)] transition hover:bg-teal-800 disabled:opacity-60"
                  >
                    {saving ? "Saving..." : "Save Security Settings"}
                  </button>
                </div>

                <div className="mt-6 grid gap-4 md:grid-cols-2">
                  <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-slate-900">
                          Two-Factor Authentication
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                          Require extra verification for admin accounts
                        </p>
                      </div>

                      <input
                        type="checkbox"
                        checked={config.two_factor_enabled}
                        onChange={(e) =>
                          handleConfigChange("two_factor_enabled", e.target.checked)
                        }
                        className="h-5 w-5 rounded"
                      />
                    </div>
                  </div>

                  <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-slate-900">
                          Login Alerts
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                          Notify admins about important login events
                        </p>
                      </div>

                      <input
                        type="checkbox"
                        checked={config.login_alerts_enabled}
                        onChange={(e) =>
                          handleConfigChange("login_alerts_enabled", e.target.checked)
                        }
                        className="h-5 w-5 rounded"
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Session Timeout (minutes)
                    </label>
                    <input
                      type="number"
                      value={config.session_timeout_minutes}
                      onChange={(e) =>
                        handleConfigChange(
                          "session_timeout_minutes",
                          Number(e.target.value)
                        )
                      }
                      className="w-full rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-teal-300 focus:ring-2 focus:ring-teal-100"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Password Rotation (days)
                    </label>
                    <input
                      type="number"
                      value={config.password_rotation_days}
                      onChange={(e) =>
                        handleConfigChange(
                          "password_rotation_days",
                          Number(e.target.value)
                        )
                      }
                      className="w-full rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-teal-300 focus:ring-2 focus:ring-teal-100"
                    />
                  </div>
                </div>

                {message ? (
                  <div
                    className={`mt-4 rounded-2xl px-4 py-3 text-sm ${
                      message.toLowerCase().includes("success")
                        ? "border border-emerald-200 bg-emerald-50 text-emerald-700"
                        : "border border-red-200 bg-red-50 text-red-600"
                    }`}
                  >
                    {message}
                  </div>
                ) : null}
              </GlassCard>

              <GlassCard>
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal-700">
                  Notes
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
                  Access Summary
                </h2>

                <div className="mt-5 space-y-4">
                  <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-4">
                    <p className="text-sm font-medium text-slate-500">Source</p>
                    <p className="mt-2 font-semibold text-slate-900">
                      FastAPI admin security endpoints
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-4">
                    <p className="text-sm font-medium text-slate-500">Admin Roles</p>
                    <p className="mt-2 font-semibold text-slate-900">
                      Controlled centrally for staff access
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-4">
                    <p className="text-sm font-medium text-slate-500">
                      Next Improvement
                    </p>
                    <p className="mt-2 font-semibold text-slate-900">
                      Add audit trail and per-module permission rules
                    </p>
                  </div>
                </div>
              </GlassCard>
            </section>

            <section>
              <GlassCard>
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal-700">
                      Access Control
                    </p>
                    <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
                      Admin Roles & Access
                    </h2>
                    <p className="mt-2 text-sm text-slate-500">
                      Review admin staff accounts and role assignments.
                    </p>
                  </div>

                  <div className="w-full max-w-sm">
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search by name, email, role, or status"
                      className="w-full rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-teal-300 focus:ring-2 focus:ring-teal-100"
                    />
                  </div>
                </div>

                <div className="mt-6">
                  {filteredAdmins.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="min-w-full border-separate border-spacing-y-2">
                        <thead>
                          <tr className="text-left text-sm text-slate-500">
                            <th className="px-4 py-2 font-medium">Admin</th>
                            <th className="px-4 py-2 font-medium">Email</th>
                            <th className="px-4 py-2 font-medium">Role</th>
                            <th className="px-4 py-2 font-medium">Status</th>
                            <th className="px-4 py-2 font-medium">Action</th>
                          </tr>
                        </thead>

                        <tbody>
                          {filteredAdmins.map((admin) => (
                            <tr
                              key={admin.id}
                              className="bg-white/70 shadow-[0_4px_14px_rgba(15,23,42,0.04)]"
                            >
                              <td className="rounded-l-2xl px-4 py-4">
                                <div className="flex items-center gap-3">
                                  {admin.avatar_url ? (
                                    <img
                                      src={admin.avatar_url}
                                      alt={admin.full_name}
                                      className="h-11 w-11 rounded-full object-cover"
                                    />
                                  ) : (
                                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-teal-700 to-cyan-600 text-sm font-semibold text-white">
                                      {getInitials(admin.full_name || "Admin")}
                                    </div>
                                  )}

                                  <div>
                                    <p className="font-medium text-slate-900">
                                      {admin.full_name || "Unnamed Admin"}
                                    </p>
                                    <p className="mt-1 text-xs text-slate-500">
                                      ID: {admin.id}
                                    </p>
                                  </div>
                                </div>
                              </td>

                              <td className="px-4 py-4 text-sm text-slate-700">
                                {admin.email || "-"}
                              </td>

                              <td className="px-4 py-4">
                                <span
                                  className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getRoleClasses(
                                    admin.role
                                  )}`}
                                >
                                  {admin.role || "unknown"}
                                </span>
                              </td>

                              <td className="px-4 py-4 text-sm text-slate-700">
                                {admin.status || "active"}
                              </td>

                              <td className="rounded-r-2xl px-4 py-4">
                                <button className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50">
                                  Manage Role
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="text-slate-500">No admin accounts found.</p>
                  )}
                </div>
              </GlassCard>
            </section>
          </>
        )}
      </div>
    </GlassPage>
  );
}