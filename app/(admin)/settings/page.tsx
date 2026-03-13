"use client";

import { useEffect, useState } from "react";
import GlassPage from "@/components/GlassPage";
import GlassCard from "@/components/GlassCard";

type AppSettings = {
  app_name: string;
  support_email: string;
  timezone: string;
  default_language: string;
  onboarding_enabled: boolean;
  notifications_default_enabled: boolean;
};

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000";

const defaultSettings: AppSettings = {
  app_name: "HADI",
  support_email: "",
  timezone: "Asia/Kuala_Lumpur",
  default_language: "en",
  onboarding_enabled: true,
  notifications_default_enabled: true,
};

export default function SettingsPage() {
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const getToken = () =>
    localStorage.getItem("token") || localStorage.getItem("admin_token");

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        setLoading(true);
        setError("");

        const token = getToken();

        const res = await fetch(`${API_BASE_URL}/api/v1/admin/settings`, {
          headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            Accept: "application/json",
          },
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.detail || "Failed to fetch settings");
        }

        setSettings({
          ...defaultSettings,
          ...data,
        });
      } catch (err: unknown) {
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("Failed to fetch settings");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  const handleChange = <K extends keyof AppSettings>(
    field: K,
    value: AppSettings[K]
  ) => {
    setSettings((prev) => ({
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

      const res = await fetch(`${API_BASE_URL}/api/v1/admin/settings`, {
        method: "PUT",
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(settings),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.detail || "Failed to save settings");
      }

      setSettings({
        ...defaultSettings,
        ...data,
      });
      setMessage("Settings updated successfully.");
    } catch (err: unknown) {
      if (err instanceof Error) {
        setMessage(err.message);
      } else {
        setMessage("Failed to save settings");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <GlassPage
      title="Settings"
      subtitle="Configure general application settings"
    >
      <div className="space-y-6">
        <section className="grid gap-5 md:grid-cols-3">
          <GlassCard>
            <p className="text-sm font-medium text-slate-500">App Name</p>
            <h3 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
              {settings.app_name || "-"}
            </h3>
            <p className="mt-2 text-xs text-slate-500">
              Current application branding
            </p>
          </GlassCard>

          <GlassCard>
            <p className="text-sm font-medium text-slate-500">Timezone</p>
            <h3 className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">
              {settings.timezone || "-"}
            </h3>
            <p className="mt-2 text-xs text-slate-500">
              Default app operating timezone
            </p>
          </GlassCard>

          <GlassCard>
            <p className="text-sm font-medium text-slate-500">Language</p>
            <h3 className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">
              {settings.default_language || "-"}
            </h3>
            <p className="mt-2 text-xs text-slate-500">
              Current default language setting
            </p>
          </GlassCard>
        </section>

        {loading ? (
          <GlassCard>
            <p className="text-slate-600">Loading settings...</p>
          </GlassCard>
        ) : error ? (
          <GlassCard className="border-red-200 bg-red-50/80">
            <p className="text-red-600">{error}</p>
          </GlassCard>
        ) : (
          <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            <GlassCard className="xl:col-span-2">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal-700">
                    General
                  </p>
                  <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
                    General Settings
                  </h2>
                  <p className="mt-2 text-sm text-slate-500">
                    Manage application identity, support contact, timezone, and
                    default preferences.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving}
                  className="rounded-2xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white shadow-[0_10px_20px_rgba(15,118,110,0.18)] transition hover:bg-teal-800 disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save Settings"}
                </button>
              </div>

              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Application Name
                  </label>
                  <input
                    value={settings.app_name}
                    onChange={(e) => handleChange("app_name", e.target.value)}
                    className="w-full rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-teal-300 focus:ring-2 focus:ring-teal-100"
                    placeholder="HADI"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Support Email
                  </label>
                  <input
                    type="email"
                    value={settings.support_email}
                    onChange={(e) =>
                      handleChange("support_email", e.target.value)
                    }
                    className="w-full rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-teal-300 focus:ring-2 focus:ring-teal-100"
                    placeholder="support@hadi.com"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Timezone
                  </label>
                  <input
                    value={settings.timezone}
                    onChange={(e) => handleChange("timezone", e.target.value)}
                    className="w-full rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-teal-300 focus:ring-2 focus:ring-teal-100"
                    placeholder="Asia/Kuala_Lumpur"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Default Language
                  </label>
                  <select
                    value={settings.default_language}
                    onChange={(e) =>
                      handleChange("default_language", e.target.value)
                    }
                    className="w-full rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-teal-300 focus:ring-2 focus:ring-teal-100"
                  >
                    <option value="en">English</option>
                    <option value="ms">Bahasa Melayu</option>
                    <option value="ar">Arabic</option>
                  </select>
                </div>
              </div>

              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-slate-900">
                        Onboarding Enabled
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        Show onboarding flow for new users
                      </p>
                    </div>

                    <input
                      type="checkbox"
                      checked={settings.onboarding_enabled}
                      onChange={(e) =>
                        handleChange("onboarding_enabled", e.target.checked)
                      }
                      className="h-5 w-5 rounded"
                    />
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-slate-900">
                        Notifications Enabled by Default
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        Set default notification preference for users
                      </p>
                    </div>

                    <input
                      type="checkbox"
                      checked={settings.notifications_default_enabled}
                      onChange={(e) =>
                        handleChange(
                          "notifications_default_enabled",
                          e.target.checked
                        )
                      }
                      className="h-5 w-5 rounded"
                    />
                  </div>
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
                User Preferences
              </h2>

              <div className="mt-5 space-y-4">
                <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-4">
                  <p className="text-sm font-medium text-slate-500">Source</p>
                  <p className="mt-2 font-semibold text-slate-900">
                    FastAPI admin settings endpoint
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-4">
                  <p className="text-sm font-medium text-slate-500">Flutter Sync</p>
                  <p className="mt-2 font-semibold text-slate-900">
                    Shared app preferences can feed mobile defaults
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-4">
                  <p className="text-sm font-medium text-slate-500">
                    Next Improvement
                  </p>
                  <p className="mt-2 font-semibold text-slate-900">
                    Add branding logo upload and theme preferences
                  </p>
                </div>
              </div>
            </GlassCard>
          </section>
        )}
      </div>
    </GlassPage>
  );
}