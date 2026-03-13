"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import GlassPage from "@/components/GlassPage";
import GlassCard from "@/components/GlassCard";
import GlassStatCard from "@/components/GlassStatCard";
import { getDashboardStats, DashboardStats } from "@/lib/dashboard";

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadStats = async () => {
      try {
        setError("");
        const data = await getDashboardStats();
        setStats(data);
      } catch (err: unknown) {
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("Failed to load dashboard");
        }
      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, []);

  return (
    <GlassPage
      title="Dashboard"
      subtitle="Overview of HADI platform activity and admin controls"
    >
      <div className="space-y-6">
        {loading ? (
          <GlassCard>
            <p className="text-slate-600">Loading dashboard...</p>
          </GlassCard>
        ) : error ? (
          <GlassCard className="border-red-200 bg-red-50/80">
            <p className="text-red-600">{error}</p>
          </GlassCard>
        ) : (
          <>
            <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
              <GlassStatCard
                label="Total Users"
                value={stats?.totalUsers ?? 0}
                hint="Registered accounts"
              />
              <GlassStatCard
                label="Mosques"
                value={stats?.totalMosques ?? 0}
                hint="Available mosque records"
              />
              <GlassStatCard
                label="Halal Restaurants"
                value={stats?.totalRestaurants ?? 0}
                hint="Managed restaurant records"
              />
              <GlassStatCard
                label="Notifications"
                value={stats?.notificationsSent ?? 0}
                hint="Sent by admin system"
              />
            </section>

            <section className="grid gap-6 xl:grid-cols-3">
              <GlassCard className="xl:col-span-2">
                <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
                  <div className="max-w-2xl">
                    <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal-700">
                      Overview
                    </p>
                    <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
                      Platform Summary
                    </h2>
                    <p className="mt-3 text-sm leading-6 text-slate-600 md:text-base">
                      This admin dashboard is connected to the same backend
                      powering the HADI mobile application. Updates from admin
                      staff can be reflected in Flutter app content through the
                      shared FastAPI and database layer.
                    </p>
                  </div>

                  <div className="rounded-2xl border border-teal-100 bg-teal-50/80 px-4 py-3 text-sm text-teal-800">
                    Live backend integration enabled
                  </div>
                </div>

                <div className="mt-6 grid gap-4 md:grid-cols-2">
                  <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-5">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-slate-500">
                        Mobile App Sync
                      </p>
                      <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                        Connected
                      </span>
                    </div>

                    <p className="mt-3 text-lg font-semibold text-slate-900">
                      Shared database active
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      Admin changes can update mobile-facing data for users,
                      mosques, halal places, policies, and more.
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-5">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-slate-500">
                        Backend API
                      </p>
                      <span className="rounded-full bg-sky-100 px-2.5 py-1 text-xs font-semibold text-sky-700">
                        Live
                      </span>
                    </div>

                    <p className="mt-3 text-lg font-semibold text-slate-900">
                      FastAPI admin endpoints
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      Dashboard statistics are loaded directly from your admin
                      backend routes.
                    </p>
                  </div>
                </div>
              </GlassCard>

              <GlassCard>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal-700">
                      Admin
                    </p>
                    <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
                      Quick Actions
                    </h2>
                  </div>
                </div>

                <div className="mt-5 space-y-3">
                  <Link
                    href="/mosques"
                    className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white/70 px-4 py-3 text-sm font-medium text-slate-800 transition hover:bg-white"
                  >
                    <span>Add or Edit Mosque</span>
                    <span className="text-slate-400">→</span>
                  </Link>

                  <Link
                    href="/halalrestaurants"
                    className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white/70 px-4 py-3 text-sm font-medium text-slate-800 transition hover:bg-white"
                  >
                    <span>Manage Restaurants</span>
                    <span className="text-slate-400">→</span>
                  </Link>

                  <Link
                    href="/notifications"
                    className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white/70 px-4 py-3 text-sm font-medium text-slate-800 transition hover:bg-white"
                  >
                    <span>Send Notification</span>
                    <span className="text-slate-400">→</span>
                  </Link>

                  <Link
                    href="/policies"
                    className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white/70 px-4 py-3 text-sm font-medium text-slate-800 transition hover:bg-white"
                  >
                    <span>Update Policies</span>
                    <span className="text-slate-400">→</span>
                  </Link>
                </div>
              </GlassCard>
            </section>

            <section className="grid gap-6 xl:grid-cols-3">
              <GlassCard className="xl:col-span-2">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal-700">
                      System
                    </p>
                    <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
                      Recent Activity
                    </h2>
                  </div>

                  <button className="rounded-2xl border border-slate-200 bg-white/80 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-white">
                    View All
                  </button>
                </div>

                <div className="mt-6 space-y-4">
                  <div className="flex items-start gap-4 rounded-2xl border border-slate-200/70 bg-white/70 p-4">
                    <div className="mt-1 h-3 w-3 rounded-full bg-emerald-500" />
                    <div>
                      <p className="font-medium text-slate-900">
                        Backend API connected successfully
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        Dashboard metrics are being loaded from the admin
                        analytics endpoint.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4 rounded-2xl border border-slate-200/70 bg-white/70 p-4">
                    <div className="mt-1 h-3 w-3 rounded-full bg-sky-500" />
                    <div>
                      <p className="font-medium text-slate-900">
                        Shared mobile data architecture ready
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        Admin panel and Flutter app can use the same backend
                        data source.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4 rounded-2xl border border-slate-200/70 bg-white/70 p-4">
                    <div className="mt-1 h-3 w-3 rounded-full bg-amber-500" />
                    <div>
                      <p className="font-medium text-slate-900">
                        Admin modules available for expansion
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        Users, mosques, halal restaurants, notifications,
                        policies, and settings can be connected progressively.
                      </p>
                    </div>
                  </div>
                </div>
              </GlassCard>

              <GlassCard>
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal-700">
                  Summary
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
                  Admin Notes
                </h2>

                <div className="mt-5 space-y-4">
                  <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-4">
                    <p className="text-sm font-medium text-slate-500">
                      Priority
                    </p>
                    <p className="mt-2 font-semibold text-slate-900">
                      Connect editable modules
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-4">
                    <p className="text-sm font-medium text-slate-500">
                      Next Step
                    </p>
                    <p className="mt-2 font-semibold text-slate-900">
                      Build real CRUD for mosques and restaurants
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-4">
                    <p className="text-sm font-medium text-slate-500">
                      Mobile Sync
                    </p>
                    <p className="mt-2 font-semibold text-slate-900">
                      Ready through shared API design
                    </p>
                  </div>
                </div>
              </GlassCard>
            </section>
          </>
        )}
      </div>
    </GlassPage>
  );
}