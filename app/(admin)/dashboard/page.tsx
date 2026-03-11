"use client";

import { useEffect, useState } from "react";
import { getDashboardStats, DashboardStats } from "@/lib/dashboard";

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadStats = async () => {
      try {
        const data = await getDashboardStats();
        setStats(data);
      } catch (err: any) {
        setError(err.message || "Failed to load dashboard");
      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, []);

  if (loading) {
    return <div className="rounded-2xl bg-white p-6 shadow-sm">Loading dashboard...</div>;
  }

  if (error) {
    return <div className="rounded-2xl bg-white p-6 shadow-sm text-red-600">{error}</div>;
  }

  const cards = [
    { title: "Total Users", value: stats?.total_users ?? 0 },
    { title: "Mosques", value: stats?.total_mosques ?? 0 },
    { title: "Halal Restaurants", value: stats?.total_halal_restaurants ?? 0 },
    { title: "Notifications Sent", value: stats?.total_notifications ?? 0 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-slate-900">Dashboard</h2>
        <p className="mt-1 text-slate-500">Live data from backend.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {cards.map((item) => (
          <div key={item.title} className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">{item.title}</p>
            <p className="mt-2 text-2xl font-bold text-slate-900">{item.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}