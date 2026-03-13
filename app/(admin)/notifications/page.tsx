"use client";

import { useEffect, useMemo, useState } from "react";
import GlassPage from "@/components/GlassPage";
import GlassCard from "@/components/GlassCard";

type NotificationItem = {
  id: string;
  title: string;
  message: string;
  target_type?: string;
  status?: string;
  created_at?: string;
  scheduled_at?: string | null;
};

type NotificationForm = {
  title: string;
  message: string;
  target_type: string;
};

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000";

const emptyForm: NotificationForm = {
  title: "",
  message: "",
  target_type: "all_users",
};

function getStatusClasses(status?: string) {
  const value = (status || "").toLowerCase();

  if (value === "sent" || value === "delivered") {
    return "bg-emerald-100 text-emerald-700";
  }

  if (value === "pending" || value === "scheduled") {
    return "bg-amber-100 text-amber-700";
  }

  if (value === "failed") {
    return "bg-rose-100 text-rose-700";
  }

  return "bg-sky-100 text-sky-700";
}

function formatAudience(targetType?: string) {
  switch ((targetType || "").toLowerCase()) {
    case "all_users":
      return "All Users";
    case "active_users":
      return "Active Users";
    case "test_group":
      return "Test Group";
    default:
      return targetType || "General";
  }
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [filteredNotifications, setFilteredNotifications] = useState<
    NotificationItem[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [search, setSearch] = useState("");
  const [audienceFilter, setAudienceFilter] = useState<
    "all" | "all_users" | "active_users" | "test_group"
  >("all");
  const [form, setForm] = useState<NotificationForm>(emptyForm);

  const getToken = () =>
    localStorage.getItem("token") || localStorage.getItem("admin_token");

  const totalNotifications = useMemo(
    () => notifications.length,
    [notifications]
  );

  const sentNotifications = useMemo(
    () =>
      notifications.filter((n) =>
        ["sent", "delivered"].includes((n.status || "").toLowerCase())
      ).length,
    [notifications]
  );

  const pendingNotifications = useMemo(
    () =>
      notifications.filter((n) =>
        ["pending", "scheduled"].includes((n.status || "").toLowerCase())
      ).length,
    [notifications]
  );

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      setError("");

      const token = getToken();

      const res = await fetch(`${API_BASE_URL}/api/v1/admin/notifications`, {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          Accept: "application/json",
        },
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.detail || "Failed to fetch notifications");
      }

      setNotifications(data);
      setFilteredNotifications(data);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Failed to fetch notifications");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  useEffect(() => {
    let next = [...notifications];

    const keyword = search.trim().toLowerCase();
    if (keyword) {
      next = next.filter((item) => {
        return (
          item.title?.toLowerCase().includes(keyword) ||
          item.message?.toLowerCase().includes(keyword) ||
          item.target_type?.toLowerCase().includes(keyword) ||
          item.status?.toLowerCase().includes(keyword)
        );
      });
    }

    if (audienceFilter !== "all") {
      next = next.filter((item) => item.target_type === audienceFilter);
    }

    setFilteredNotifications(next);
  }, [notifications, search, audienceFilter]);

  const handleChange = (field: keyof NotificationForm, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setFormError("");
  };

  const buildPayload = () => {
    if (!form.title.trim()) {
      throw new Error("Notification title is required");
    }

    if (!form.message.trim()) {
      throw new Error("Notification message is required");
    }

    return {
      title: form.title.trim(),
      message: form.message.trim(),
      target_type: form.target_type,
    };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setSending(true);
      setFormError("");

      const token = getToken();
      const payload = buildPayload();

      const res = await fetch(`${API_BASE_URL}/api/v1/admin/notifications`, {
        method: "POST",
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.detail || "Failed to send notification");
      }

      resetForm();
      await fetchNotifications();
    } catch (err: unknown) {
      if (err instanceof Error) {
        setFormError(err.message);
      } else {
        setFormError("Failed to send notification");
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <GlassPage
      title="Notifications"
      subtitle="Create, send, and review app notifications"
    >
      <div className="space-y-6">
        <section className="grid gap-5 md:grid-cols-3">
          <GlassCard>
            <p className="text-sm font-medium text-slate-500">
              Total Notifications
            </p>
            <h3 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
              {totalNotifications}
            </h3>
            <p className="mt-2 text-xs text-slate-500">
              All notification records
            </p>
          </GlassCard>

          <GlassCard>
            <p className="text-sm font-medium text-slate-500">Sent</p>
            <h3 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
              {sentNotifications}
            </h3>
            <p className="mt-2 text-xs text-slate-500">
              Successfully delivered notifications
            </p>
          </GlassCard>

          <GlassCard>
            <p className="text-sm font-medium text-slate-500">Pending</p>
            <h3 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
              {pendingNotifications}
            </h3>
            <p className="mt-2 text-xs text-slate-500">
              Waiting to be sent or processed
            </p>
          </GlassCard>
        </section>

        <section className="grid gap-6 xl:grid-cols-3">
          <GlassCard className="xl:col-span-2">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal-700">
                  Composer
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
                  Send Notification
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                  Create a message for users of the HADI mobile application.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 grid gap-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Title
                </label>
                <input
                  value={form.title}
                  onChange={(e) => handleChange("title", e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-teal-300 focus:ring-2 focus:ring-teal-100"
                  placeholder="Notification title"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Message
                </label>
                <textarea
                  value={form.message}
                  onChange={(e) => handleChange("message", e.target.value)}
                  className="min-h-[140px] w-full rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-teal-300 focus:ring-2 focus:ring-teal-100"
                  placeholder="Write your message..."
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Audience
                </label>
                <select
                  value={form.target_type}
                  onChange={(e) => handleChange("target_type", e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-teal-300 focus:ring-2 focus:ring-teal-100"
                >
                  <option value="all_users">All Users</option>
                  <option value="active_users">Active Users</option>
                  <option value="test_group">Test Group</option>
                </select>
              </div>

              {formError ? (
                <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                  {formError}
                </div>
              ) : null}

              <button
                type="submit"
                disabled={sending}
                className="w-fit rounded-2xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white shadow-[0_10px_20px_rgba(15,118,110,0.18)] transition hover:bg-teal-800 disabled:opacity-60"
              >
                {sending ? "Sending..." : "Send Now"}
              </button>
            </form>
          </GlassCard>

          <GlassCard>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal-700">
              Audience
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
              Quick Filters
            </h2>

            <div className="mt-5 space-y-3">
              <button
                type="button"
                onClick={() => setAudienceFilter("all")}
                className={`w-full rounded-2xl px-4 py-3 text-left text-sm font-medium transition ${
                  audienceFilter === "all"
                    ? "bg-teal-700 text-white"
                    : "border border-slate-200 bg-white/70 text-slate-700 hover:bg-white"
                }`}
              >
                All Notifications
              </button>

              <button
                type="button"
                onClick={() => setAudienceFilter("all_users")}
                className={`w-full rounded-2xl px-4 py-3 text-left text-sm font-medium transition ${
                  audienceFilter === "all_users"
                    ? "bg-teal-700 text-white"
                    : "border border-slate-200 bg-white/70 text-slate-700 hover:bg-white"
                }`}
              >
                All Users
              </button>

              <button
                type="button"
                onClick={() => setAudienceFilter("active_users")}
                className={`w-full rounded-2xl px-4 py-3 text-left text-sm font-medium transition ${
                  audienceFilter === "active_users"
                    ? "bg-teal-700 text-white"
                    : "border border-slate-200 bg-white/70 text-slate-700 hover:bg-white"
                }`}
              >
                Active Users
              </button>

              <button
                type="button"
                onClick={() => setAudienceFilter("test_group")}
                className={`w-full rounded-2xl px-4 py-3 text-left text-sm font-medium transition ${
                  audienceFilter === "test_group"
                    ? "bg-teal-700 text-white"
                    : "border border-slate-200 bg-white/70 text-slate-700 hover:bg-white"
                }`}
              >
                Test Group
              </button>
            </div>

            <div className="mt-6 space-y-4">
              <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-4">
                <p className="text-sm font-medium text-slate-500">Data Source</p>
                <p className="mt-2 font-semibold text-slate-900">
                  FastAPI admin notifications endpoint
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-4">
                <p className="text-sm font-medium text-slate-500">Flutter Delivery</p>
                <p className="mt-2 font-semibold text-slate-900">
                  Ready for mobile app notification integration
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
                  History
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
                  Notification List
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                  Review notification messages that have been created and sent.
                </p>
              </div>

              <div className="w-full max-w-sm">
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by title, message, audience, or status"
                  className="w-full rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-teal-300 focus:ring-2 focus:ring-teal-100"
                />
              </div>
            </div>

            <div className="mt-6">
              {loading ? (
                <p className="text-slate-500">Loading notifications...</p>
              ) : error ? (
                <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                  {error}
                </div>
              ) : filteredNotifications.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="min-w-full border-separate border-spacing-y-2">
                    <thead>
                      <tr className="text-left text-sm text-slate-500">
                        <th className="px-4 py-2 font-medium">Title</th>
                        <th className="px-4 py-2 font-medium">Message</th>
                        <th className="px-4 py-2 font-medium">Audience</th>
                        <th className="px-4 py-2 font-medium">Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredNotifications.map((item) => (
                        <tr
                          key={item.id}
                          className="bg-white/70 shadow-[0_4px_14px_rgba(15,23,42,0.04)]"
                        >
                          <td className="rounded-l-2xl px-4 py-4">
                            <div>
                              <p className="font-medium text-slate-900">
                                {item.title}
                              </p>
                              <p className="mt-1 text-xs text-slate-500">
                                ID: {item.id}
                              </p>
                            </div>
                          </td>

                          <td className="px-4 py-4 text-sm text-slate-700">
                            <div className="max-w-[380px] truncate">
                              {item.message}
                            </div>
                          </td>

                          <td className="px-4 py-4 text-sm text-slate-700">
                            {formatAudience(item.target_type)}
                          </td>

                          <td className="rounded-r-2xl px-4 py-4">
                            <span
                              className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusClasses(
                                item.status
                              )}`}
                            >
                              {item.status || "unknown"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-slate-500">No notifications found.</p>
              )}
            </div>
          </GlassCard>
        </section>
      </div>
    </GlassPage>
  );
}