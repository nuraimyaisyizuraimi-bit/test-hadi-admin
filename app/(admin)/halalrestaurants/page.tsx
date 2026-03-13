"use client";

import { useEffect, useMemo, useState } from "react";
import GlassPage from "@/components/GlassPage";
import GlassCard from "@/components/GlassCard";

type HalalRestaurant = {
  id: string;
  name: string;
  address: string;
  latitude?: number | null;
  longitude?: number | null;
  status?: string;
  category?: string;
  verified?: boolean;
  created_at?: string;
};

type RestaurantForm = {
  name: string;
  address: string;
  latitude: string;
  longitude: string;
  category: string;
  status: string;
};

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000";

const emptyForm: RestaurantForm = {
  name: "",
  address: "",
  latitude: "",
  longitude: "",
  category: "",
  status: "pending",
};

function getStatusClasses(status?: string) {
  const value = (status || "").toLowerCase();

  if (value === "verified" || value === "active") {
    return "bg-emerald-100 text-emerald-700";
  }

  if (value === "pending") {
    return "bg-amber-100 text-amber-700";
  }

  if (value === "rejected" || value === "inactive") {
    return "bg-rose-100 text-rose-700";
  }

  return "bg-sky-100 text-sky-700";
}

export default function HalalRestaurantsPage() {
  const [restaurants, setRestaurants] = useState<HalalRestaurant[]>([]);
  const [filteredRestaurants, setFilteredRestaurants] = useState<HalalRestaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "verified" | "pending">("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<RestaurantForm>(emptyForm);

  const getToken = () =>
    localStorage.getItem("token") || localStorage.getItem("admin_token");

  const totalRestaurants = useMemo(() => restaurants.length, [restaurants]);
  const verifiedRestaurants = useMemo(
    () =>
      restaurants.filter(
        (item) =>
          item.verified === true ||
          (item.status || "").toLowerCase() === "verified" ||
          (item.status || "").toLowerCase() === "active"
      ).length,
    [restaurants]
  );
  const pendingRestaurants = useMemo(
    () =>
      restaurants.filter(
        (item) => (item.status || "").toLowerCase() === "pending"
      ).length,
    [restaurants]
  );

  const fetchRestaurants = async () => {
    try {
      setLoading(true);
      setError("");

      const token = getToken();

      const res = await fetch(`${API_BASE_URL}/api/v1/admin/halal-restaurants`, {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          Accept: "application/json",
        },
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.detail || "Failed to fetch halal restaurants");
      }

      setRestaurants(data);
      setFilteredRestaurants(data);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Failed to fetch halal restaurants");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRestaurants();
  }, []);

  useEffect(() => {
    let next = [...restaurants];

    const keyword = search.trim().toLowerCase();
    if (keyword) {
      next = next.filter((item) => {
        return (
          item.name?.toLowerCase().includes(keyword) ||
          item.address?.toLowerCase().includes(keyword) ||
          item.category?.toLowerCase().includes(keyword) ||
          item.status?.toLowerCase().includes(keyword)
        );
      });
    }

    if (filter === "verified") {
      next = next.filter(
        (item) =>
          item.verified === true ||
          (item.status || "").toLowerCase() === "verified" ||
          (item.status || "").toLowerCase() === "active"
      );
    }

    if (filter === "pending") {
      next = next.filter(
        (item) => (item.status || "").toLowerCase() === "pending"
      );
    }

    setFilteredRestaurants(next);
  }, [restaurants, search, filter]);

  const handleChange = (field: keyof RestaurantForm, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setFormError("");
  };

  const startEdit = (restaurant: HalalRestaurant) => {
    setEditingId(restaurant.id);
    setForm({
      name: restaurant.name || "",
      address: restaurant.address || "",
      latitude:
        restaurant.latitude === null || restaurant.latitude === undefined
          ? ""
          : String(restaurant.latitude),
      longitude:
        restaurant.longitude === null || restaurant.longitude === undefined
          ? ""
          : String(restaurant.longitude),
      category: restaurant.category || "",
      status: restaurant.status || "pending",
    });
    setFormError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const buildPayload = () => {
    if (!form.name.trim()) {
      throw new Error("Restaurant name is required");
    }

    return {
      name: form.name.trim(),
      address: form.address.trim(),
      latitude: form.latitude.trim() === "" ? null : Number(form.latitude),
      longitude: form.longitude.trim() === "" ? null : Number(form.longitude),
      category: form.category.trim(),
      status: form.status.trim() || "pending",
    };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setSaving(true);
      setFormError("");

      const token = getToken();
      const payload = buildPayload();

      const url = editingId
        ? `${API_BASE_URL}/api/v1/admin/halal-restaurants/${editingId}`
        : `${API_BASE_URL}/api/v1/admin/halal-restaurants`;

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
        throw new Error(data.detail || "Failed to save halal restaurant");
      }

      resetForm();
      await fetchRestaurants();
    } catch (err: unknown) {
      if (err instanceof Error) {
        setFormError(err.message);
      } else {
        setFormError("Failed to save halal restaurant");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (restaurantId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this restaurant?"
    );
    if (!confirmed) return;

    try {
      const token = getToken();

      const res = await fetch(
        `${API_BASE_URL}/api/v1/admin/halal-restaurants/${restaurantId}`,
        {
          method: "DELETE",
          headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            Accept: "application/json",
          },
        }
      );

      let data: any = null;
      try {
        data = await res.json();
      } catch {
        data = null;
      }

      if (!res.ok) {
        throw new Error(data?.detail || "Failed to delete halal restaurant");
      }

      await fetchRestaurants();
    } catch (err: unknown) {
      if (err instanceof Error) {
        alert(err.message);
      } else {
        alert("Failed to delete halal restaurant");
      }
    }
  };

  return (
    <GlassPage
      title="Halal Restaurants"
      subtitle="Manage halal restaurant listings, categories, and verification"
    >
      <div className="space-y-6">
        <section className="grid gap-5 md:grid-cols-3">
          <GlassCard>
            <p className="text-sm font-medium text-slate-500">Total Restaurants</p>
            <h3 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
              {totalRestaurants}
            </h3>
            <p className="mt-2 text-xs text-slate-500">All managed restaurant records</p>
          </GlassCard>

          <GlassCard>
            <p className="text-sm font-medium text-slate-500">Verified</p>
            <h3 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
              {verifiedRestaurants}
            </h3>
            <p className="mt-2 text-xs text-slate-500">Approved halal listings</p>
          </GlassCard>

          <GlassCard>
            <p className="text-sm font-medium text-slate-500">Pending</p>
            <h3 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
              {pendingRestaurants}
            </h3>
            <p className="mt-2 text-xs text-slate-500">Awaiting review or update</p>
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
                  {editingId ? "Edit Restaurant" : "Add Restaurant"}
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                  Update restaurant details used by the admin panel and Flutter app.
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

            <form onSubmit={handleSubmit} className="mt-6 grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Name
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-teal-300 focus:ring-2 focus:ring-teal-100"
                  placeholder="Restoran Warisan"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Category
                </label>
                <input
                  type="text"
                  value={form.category}
                  onChange={(e) => handleChange("category", e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-teal-300 focus:ring-2 focus:ring-teal-100"
                  placeholder="Malay, Cafe, Nasi Campur"
                />
              </div>

              <div className="md:col-span-2">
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

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Status
                </label>
                <select
                  value={form.status}
                  onChange={(e) => handleChange("status", e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-teal-300 focus:ring-2 focus:ring-teal-100"
                >
                  <option value="pending">Pending</option>
                  <option value="verified">Verified</option>
                  <option value="inactive">Inactive</option>
                </select>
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
                    ? "Update Restaurant"
                    : "Add Restaurant"}
                </button>
              </div>
            </form>
          </GlassCard>

          <GlassCard>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal-700">
              Filters
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
              Quick Filters
            </h2>

            <div className="mt-5 space-y-3">
              <button
                type="button"
                onClick={() => setFilter("all")}
                className={`w-full rounded-2xl px-4 py-3 text-left text-sm font-medium transition ${
                  filter === "all"
                    ? "bg-teal-700 text-white"
                    : "border border-slate-200 bg-white/70 text-slate-700 hover:bg-white"
                }`}
              >
                All Restaurants
              </button>

              <button
                type="button"
                onClick={() => setFilter("verified")}
                className={`w-full rounded-2xl px-4 py-3 text-left text-sm font-medium transition ${
                  filter === "verified"
                    ? "bg-teal-700 text-white"
                    : "border border-slate-200 bg-white/70 text-slate-700 hover:bg-white"
                }`}
              >
                Verified
              </button>

              <button
                type="button"
                onClick={() => setFilter("pending")}
                className={`w-full rounded-2xl px-4 py-3 text-left text-sm font-medium transition ${
                  filter === "pending"
                    ? "bg-teal-700 text-white"
                    : "border border-slate-200 bg-white/70 text-slate-700 hover:bg-white"
                }`}
              >
                Pending
              </button>
            </div>

            <div className="mt-6 space-y-4">
              <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-4">
                <p className="text-sm font-medium text-slate-500">Data Source</p>
                <p className="mt-2 font-semibold text-slate-900">
                  FastAPI admin halal restaurants endpoint
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-4">
                <p className="text-sm font-medium text-slate-500">Flutter Sync</p>
                <p className="mt-2 font-semibold text-slate-900">
                  Shared halal listing data can feed the mobile app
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
                  Restaurant List
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                  Review and manage halal restaurant records from your backend database.
                </p>
              </div>

              <div className="w-full max-w-sm">
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by name, address, category, or status"
                  className="w-full rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-teal-300 focus:ring-2 focus:ring-teal-100"
                />
              </div>
            </div>

            <div className="mt-6">
              {loading ? (
                <p className="text-slate-500">Loading halal restaurants...</p>
              ) : error ? (
                <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                  {error}
                </div>
              ) : filteredRestaurants.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="min-w-full border-separate border-spacing-y-2">
                    <thead>
                      <tr className="text-left text-sm text-slate-500">
                        <th className="px-4 py-2 font-medium">Name</th>
                        <th className="px-4 py-2 font-medium">Address</th>
                        <th className="px-4 py-2 font-medium">Category</th>
                        <th className="px-4 py-2 font-medium">Status</th>
                        <th className="px-4 py-2 font-medium">Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredRestaurants.map((restaurant) => (
                        <tr
                          key={restaurant.id}
                          className="bg-white/70 shadow-[0_4px_14px_rgba(15,23,42,0.04)]"
                        >
                          <td className="rounded-l-2xl px-4 py-4">
                            <div>
                              <p className="font-medium text-slate-900">
                                {restaurant.name}
                              </p>
                              <p className="mt-1 text-xs text-slate-500">
                                ID: {restaurant.id}
                              </p>
                            </div>
                          </td>

                          <td className="px-4 py-4 text-sm text-slate-700">
                            {restaurant.address || "-"}
                          </td>

                          <td className="px-4 py-4 text-sm text-slate-700">
                            {restaurant.category || "-"}
                          </td>

                          <td className="px-4 py-4">
                            <span
                              className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusClasses(
                                restaurant.status
                              )}`}
                            >
                              {restaurant.status || "unknown"}
                            </span>
                          </td>

                          <td className="rounded-r-2xl px-4 py-4">
                            <div className="flex flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={() => startEdit(restaurant)}
                                className="rounded-xl bg-amber-500 px-3 py-2 text-xs font-medium text-white transition hover:bg-amber-600"
                              >
                                Edit
                              </button>

                              <button
                                type="button"
                                onClick={() => handleDelete(restaurant.id)}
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
                <p className="text-slate-500">No restaurant data found.</p>
              )}
            </div>
          </GlassCard>
        </section>
      </div>
    </GlassPage>
  );
}