export default function AppConfigPage() {
  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm">
      <h2 className="text-2xl font-bold text-slate-900">App Config</h2>
      <p className="mt-2 text-slate-500">App configuration settings will appear here.</p>
    </div>
  );
}"use client";

import { useEffect, useState } from "react";
import GlassPage from "@/components/GlassPage";
import GlassCard from "@/components/GlassCard";

type AppConfig = {
  api_base_url: string;
  mapbox_enabled: boolean;
  prayer_module_enabled: boolean;
  quran_audio_enabled: boolean;
  halal_module_enabled: boolean;
  hijri_module_enabled: boolean;
  maintenance_mode: boolean;
};

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000";

const defaultConfig: AppConfig = {
  api_base_url: "",
  mapbox_enabled: true,
  prayer_module_enabled: true,
  quran_audio_enabled: true,
  halal_module_enabled: true,
  hijri_module_enabled: true,
  maintenance_mode: false,
};

export default function AppConfigPage() {
  const [config, setConfig] = useState<AppConfig>(defaultConfig);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const getToken = () =>
    localStorage.getItem("token") || localStorage.getItem("admin_token");

  useEffect(() => {
    const fetchConfig = async () => {
      try {
        setLoading(true);
        setError("");

        const token = getToken();

        const res = await fetch(`${API_BASE_URL}/api/v1/admin/config`, {
          headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            Accept: "application/json",
          },
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.detail || "Failed to fetch app config");
        }

        setConfig({
          ...defaultConfig,
          ...data,
        });
      } catch (err: unknown) {
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("Failed to fetch app config");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchConfig();
  }, []);

  const handleChange = <K extends keyof AppConfig>(
    field: K,
    value: AppConfig[K]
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

      const res = await fetch(`${API_BASE_URL}/api/v1/admin/config`, {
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
        throw new Error(data.detail || "Failed to save app config");
      }

      setConfig({
        ...defaultConfig,
        ...data,
      });
      setMessage("App configuration updated successfully.");
    } catch (err: unknown) {
      if (err instanceof Error) {
        setMessage(err.message);
      } else {
        setMessage("Failed to save app config");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <GlassPage
      title="App Config"
      subtitle="Manage environment and feature configuration"
    >
      <div className="space-y-6">
        <section className="grid gap-5 md:grid-cols-3">
          <GlassCard>
            <p className="text-sm font-medium text-slate-500">API Base URL</p>
            <h3 className="mt-3 text-lg font-semibold tracking-tight text-slate-900 break-all">
              {config.api_base_url || "-"}
            </h3>
            <p className="mt-2 text-xs text-slate-500">
              Current backend endpoint configuration
            </p>
          </GlassCard>

          <GlassCard>
            <p className="text-sm font-medium text-slate-500">
              Maintenance Mode
            </p>
            <h3 className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">
              {config.maintenance_mode ? "Enabled" : "Disabled"}
            </h3>
            <p className="mt-2 text-xs text-slate-500">
              App-wide maintenance state
            </p>
          </GlassCard>

          <GlassCard>
            <p className="text-sm font-medium text-slate-500">Feature Modules</p>
            <h3 className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">
              5
            </h3>
            <p className="mt-2 text-xs text-slate-500">
              Toggleable app modules and services
            </p>
          </GlassCard>
        </section>

        {loading ? (
          <GlassCard>
            <p className="text-slate-600">Loading app config...</p>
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
                    Configuration
                  </p>
                  <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
                    Environment Configuration
                  </h2>
                  <p className="mt-2 text-sm text-slate-500">
                    Manage core configuration values and module availability for
                    the HADI app ecosystem.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving}
                  className="rounded-2xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white shadow-[0_10px_20px_rgba(15,118,110,0.18)] transition hover:bg-teal-800 disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save Config"}
                </button>
              </div>

              <div className="mt-6">
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  API Base URL
                </label>
                <input
                  value={config.api_base_url}
                  onChange={(e) => handleChange("api_base_url", e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-teal-300 focus:ring-2 focus:ring-teal-100"
                  placeholder="https://api.hadiapp.com"
                />
              </div>

              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-slate-900">
                        Mapbox Enabled
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        Enable location and map services
                      </p>
                    </div>

                    <input
                      type="checkbox"
                      checked={config.mapbox_enabled}
                      onChange={(e) =>
                        handleChange("mapbox_enabled", e.target.checked)
                      }
                      className="h-5 w-5 rounded"
                    />
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-slate-900">
                        Prayer Module Enabled
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        Allow prayer features in the app
                      </p>
                    </div>

                    <input
                      type="checkbox"
                      checked={config.prayer_module_enabled}
                      onChange={(e) =>
                        handleChange("prayer_module_enabled", e.target.checked)
                      }
                      className="h-5 w-5 rounded"
                    />
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-slate-900">
                        Quran Audio Enabled
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        Enable Quran audio playback support
                      </p>
                    </div>

                    <input
                      type="checkbox"
                      checked={config.quran_audio_enabled}
                      onChange={(e) =>
                        handleChange("quran_audio_enabled", e.target.checked)
                      }
                      className="h-5 w-5 rounded"
                    />
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-slate-900">
                        Halal Module Enabled
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        Show halal discovery content in Flutter app
                      </p>
                    </div>

                    <input
                      type="checkbox"
                      checked={config.halal_module_enabled}
                      onChange={(e) =>
                        handleChange("halal_module_enabled", e.target.checked)
                      }
                      className="h-5 w-5 rounded"
                    />
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-slate-900">
                        Hijri Module Enabled
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        Show Hijri calendar module in app
                      </p>
                    </div>

                    <input
                      type="checkbox"
                      checked={config.hijri_module_enabled}
                      onChange={(e) =>
                        handleChange("hijri_module_enabled", e.target.checked)
                      }
                      className="h-5 w-5 rounded"
                    />
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-slate-900">
                        Maintenance Mode
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        Restrict app access for maintenance
                      </p>
                    </div>

                    <input
                      type="checkbox"
                      checked={config.maintenance_mode}
                      onChange={(e) =>
                        handleChange("maintenance_mode", e.target.checked)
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
                Feature Toggles
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
                App Notes
              </h2>

              <div className="mt-5 space-y-4">
                <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-4">
                  <p className="text-sm font-medium text-slate-500">Source</p>
                  <p className="mt-2 font-semibold text-slate-900">
                    FastAPI admin config endpoint
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-4">
                  <p className="text-sm font-medium text-slate-500">Flutter Sync</p>
                  <p className="mt-2 font-semibold text-slate-900">
                    Feature availability can be controlled centrally
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-4">
                  <p className="text-sm font-medium text-slate-500">
                    Next Improvement
                  </p>
                  <p className="mt-2 font-semibold text-slate-900">
                    Add safe config validation and admin audit log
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