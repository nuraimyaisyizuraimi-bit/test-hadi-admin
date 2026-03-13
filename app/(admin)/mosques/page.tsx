"use client";

import { useEffect, useMemo, useState } from "react";
import GlassPage from "@/components/GlassPage";
import GlassCard from "@/components/GlassCard";
import MosqueMapPicker from "@/components/MosqueMapPicker";
import MosqueLocationSearch from "@/components/MosqueLocationSearch";

type Mosque = {
  id: string;
  name: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  created_at?: string;
};

type MosqueForm = {
  name: string;
  address: string;
  latitude: string;
  longitude: string;
};

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000";

const emptyForm: MosqueForm = {
  name: "",
  address: "",
  latitude: "",
  longitude: "",
};

export default function MosquesPage() {
  const [mosques, setMosques] = useState<Mosque[]>([]);
  const [filteredMosques, setFilteredMosques] = useState<Mosque[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [search, setSearch] = useState("");
  const [form, setForm] = useState<MosqueForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);

  const getToken = () => localStorage.getItem("token") || localStorage.getItem("admin_token");

  const totalMosques = useMemo(() => mosques.length, [mosques]);

  const mappedMosques = useMemo(
    () =>
      mosques.filter(
        (m) =>
          m.latitude !== null &&
          m.latitude !== undefined &&
          m.longitude !== null &&
          m.longitude !== undefined
      ).length,
    [mosques]
  );

  const fetchMosques = async () => {
    try {
      setLoading(true);
      setError("");

      const token = getToken();

      const res = await fetch(`${API_BASE_URL}/api/v1/admin/mosques`, {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          Accept: "application/json",
        },
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.detail || "Failed to fetch mosques");
      }

      setMosques(data);
      setFilteredMosques(data);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Failed to fetch mosques");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMosques();
  }, []);

  useEffect(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) {
      setFilteredMosques(mosques);
      return;
    }

    setFilteredMosques(
      mosques.filter((mosque) => {
        return (
          mosque.name?.toLowerCase().includes(keyword) ||
          mosque.address?.toLowerCase().includes(keyword) ||
          String(mosque.latitude ?? "").includes(keyword) ||
          String(mosque.longitude ?? "").includes(keyword)
        );
      })
    );
  }, [search, mosques]);

  const handleChange = (field: keyof MosqueForm, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setFormError("");
  };

  const startEdit = (mosque: Mosque) => {
    setEditingId(mosque.id);
    setForm({
      name: mosque.name || "",
      address: mosque.address || "",
      latitude:
        mosque.latitude === null || mosque.latitude === undefined
          ? ""
          : String(mosque.latitude),
      longitude:
        mosque.longitude === null || mosque.longitude === undefined
          ? ""
          : String(mosque.longitude),
    });
    setFormError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const buildPayload = () => {
    if (!form.name.trim()) {
      throw new Error("Mosque name is required");
    }

    return {
      name: form.name.trim(),
      address: form.address.trim(),
      latitude: form.latitude.trim() === "" ? null : Number(form.latitude),
      longitude: form.longitude.trim() === "" ? null : Number(form.longitude),
    };
  };

  const handleMapLocationChange = (lat: string, lng: string, address?: string) => {
    setForm((prev) => ({
      ...prev,
      latitude: lat,
      longitude: lng,
      address: address && !prev.address ? address : prev.address || address || "",
    }));
  };

  const handleSearchLocationSelect = (lat: string, lng: string, address: string) => {
    setForm((prev) => ({
      ...prev,
      latitude: lat,
      longitude: lng,
      address,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setSaving(true);
      setFormError("");

      const token = getToken();
      const payload = buildPayload();

      const url = editingId
        ? `${API_BASE_URL}/api/v1/admin/mosques/${editingId}`
        : `${API_BASE_URL}/api/v1/admin/mosques`;

      const method = editingId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.detail || "Failed to save mosque");
      }

      resetForm();
      await fetchMosques();
    } catch (err: unknown) {
      if (err instanceof Error) {
        setFormError(err.message);
      } else {
        setFormError("Failed to save mosque");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (mosqueId: string) => {
    const confirmed = window.confirm("Are you sure you want to delete this mosque?");
    if (!confirmed) return;

    try {
      const token = getToken();

      const res = await fetch(`${API_BASE_URL}/api/v1/admin/mosques/${mosqueId}`, {
        method: "DELETE",
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          Accept: "application/json",
        },
      });

      let data: any = null;
      try {
        data = await res.json();
      } catch {
        data = null;
      }

      if (!res.ok) {
        throw new Error(data?.detail || "Failed to delete mosque");
      }

      await fetchMosques();
    } catch (err: unknown) {
      if (err instanceof Error) {
        alert(err.message);
      } else {
        alert("Failed to delete mosque");
      }
    }
  };

  return (
    <GlassPage
      title="Mosques"
      subtitle="Manage mosque records, map locations, and Flutter-facing content"
    >
      <div className="space-y-6">
        <section className="grid gap-5 md:grid-cols-3">
          <GlassCard>
            <p className="text-sm font-medium text-slate-500">Total Mosques</p>
            <h3 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
              {totalMosques}
            </h3>
            <p className="mt-2 text-xs text-slate-500">Admin-managed mosque records</p>
          </GlassCard>

          <GlassCard>
            <p className="text-sm font-medium text-slate-500">Mapped Locations</p>
            <h3 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
              {mappedMosques}
            </h3>
            <p className="mt-2 text-xs text-slate-500">Mosques with coordinates</p>
          </GlassCard>

          <GlassCard>
            <p className="text-sm font-medium text-slate-500">Editing Mode</p>
            <h3 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
              {editingId ? "On" : "Off"}
            </h3>
            <p className="mt-2 text-xs text-slate-500">
              {editingId ? "Currently editing a mosque record" : "Creating new mosque record"}
            </p>
          </GlassCard>
        </section>

        <section className="grid gap-6 xl:grid-cols-3">
          <GlassCard className="xl:col-span-2">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal-700">
                  Admin Form
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
                  {editingId ? "Edit Mosque" : "Add Mosque"}
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                  Update mosque information used across the admin panel and mobile app.
                </p>
              </div>

              {editingId ? (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  Cancel Edit
                </button>
              ) : null}
            </div>

            <div className="mt-6 space-y-6">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Search Location
                </label>
                <MosqueLocationSearch onSelect={handleSearchLocationSelect} />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Pick on Map
                </label>
                <div className="overflow-hidden rounded-[24px] border border-slate-200 bg-white/60">
                  <MosqueMapPicker
                    latitude={form.latitude}
                    longitude={form.longitude}
                    onChange={handleMapLocationChange}
                  />
                </div>
              </div>

              <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Name
                  </label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => handleChange("name", e.target.value)}
                    className="w-full rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-teal-300 focus:ring-2 focus:ring-teal-100"
                    placeholder="Masjid Jamek"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Address
                  </label>
                  <input
                    type="text"
                    value={form.address}
                    onChange={(e) => handleChange("address", e.target.value)}
                    className="w-full rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-teal-300 focus:ring-2 focus:ring-teal-100"
                    placeholder="Kajang, Selangor"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Latitude
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={form.latitude}
                    onChange={(e) => handleChange("latitude", e.target.value)}
                    className="w-full rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-teal-300 focus:ring-2 focus:ring-teal-100"
                    placeholder="2.9923"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Longitude
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={form.longitude}
                    onChange={(e) => handleChange("longitude", e.target.value)}
                    className="w-full rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-teal-300 focus:ring-2 focus:ring-teal-100"
                    placeholder="101.7909"
                  />
                </div>

                <div className="md:col-span-2">
                  {formError ? (
                    <div className="mb-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                      {formError}
                    </div>
                  ) : null}

                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-2xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white shadow-[0_10px_20px_rgba(15,118,110,0.18)] transition hover:bg-teal-800 disabled:opacity-60"
                  >
                    {saving
                      ? "Saving..."
                      : editingId
                      ? "Update Mosque"
                      : "Add Mosque"}
                  </button>
                </div>
              </form>
            </div>
          </GlassCard>

          <GlassCard>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal-700">
              Notes
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
              Data Summary
            </h2>

            <div className="mt-5 space-y-4">
              <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-4">
                <p className="text-sm font-medium text-slate-500">Data Source</p>
                <p className="mt-2 font-semibold text-slate-900">
                  FastAPI admin mosques endpoint
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-4">
                <p className="text-sm font-medium text-slate-500">Flutter Sync</p>
                <p className="mt-2 font-semibold text-slate-900">
                  Shared mosque data structure ready
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-4">
                <p className="text-sm font-medium text-slate-500">Next CRUD Step</p>
                <p className="mt-2 font-semibold text-slate-900">
                  Add image upload and verification status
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
                  Records
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
                  Mosques List
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                  Review and manage mosque entries from your backend database.
                </p>
              </div>

              <div className="w-full max-w-sm">
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by mosque name, address, or coordinates"
                  className="w-full rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-teal-300 focus:ring-2 focus:ring-teal-100"
                />
              </div>
            </div>

            <div className="mt-6">
              {loading ? (
                <p className="text-slate-500">Loading mosques...</p>
              ) : error ? (
                <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                  {error}
                </div>
              ) : filteredMosques.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="min-w-full border-separate border-spacing-y-2">
                    <thead>
                      <tr className="text-left text-sm text-slate-500">
                        <th className="px-4 py-2 font-medium">Name</th>
                        <th className="px-4 py-2 font-medium">Address</th>
                        <th className="px-4 py-2 font-medium">Latitude</th>
                        <th className="px-4 py-2 font-medium">Longitude</th>
                        <th className="px-4 py-2 font-medium">Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredMosques.map((mosque) => (
                        <tr
                          key={mosque.id}
                          className="bg-white/70 shadow-[0_4px_14px_rgba(15,23,42,0.04)]"
                        >
                          <td className="rounded-l-2xl px-4 py-4">
                            <div>
                              <p className="font-medium text-slate-900">
                                {mosque.name}
                              </p>
                              <p className="mt-1 text-xs text-slate-500">
                                ID: {mosque.id}
                              </p>
                            </div>
                          </td>

                          <td className="px-4 py-4 text-sm text-slate-700">
                            {mosque.address || "-"}
                          </td>

                          <td className="px-4 py-4 text-sm text-slate-700">
                            {mosque.latitude ?? "-"}
                          </td>

                          <td className="px-4 py-4 text-sm text-slate-700">
                            {mosque.longitude ?? "-"}
                          </td>

                          <td className="rounded-r-2xl px-4 py-4">
                            <div className="flex flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={() => startEdit(mosque)}
                                className="rounded-xl bg-amber-500 px-3 py-2 text-xs font-medium text-white transition hover:bg-amber-600"
                              >
                                Edit
                              </button>

                              <button
                                type="button"
                                onClick={() => handleDelete(mosque.id)}
                                className="rounded-xl bg-rose-500 px-3 py-2 text-xs font-medium text-white transition hover:bg-rose-600"
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-slate-500">No mosques found.</p>
              )}
            </div>
          </GlassCard>
        </section>
      </div>
    </GlassPage>
  );
}