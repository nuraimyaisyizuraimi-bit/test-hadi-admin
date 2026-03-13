export default function AnalyticsPage() {
  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm">
      <h2 className="text-2xl font-bold text-slate-900">Analytics</h2>
      <p className="mt-2 text-slate-500">Analytics dashboard will appear here.</p>
    </div>
  );
}import GlassPage from "@/components/GlassPage";
import GlassCard from "@/components/GlassCard";
import GlassStatCard from "@/components/GlassStatCard";

export default function AnalyticsPage() {
  return (
    <GlassPage title="Analytics" subtitle="Overview of engagement and feature usage">
      <div className="space-y-6">
        <div className="grid gap-5 md:grid-cols-3">
          <GlassStatCard
            label="Daily Active Users"
            value="1,248"
            hint="Today"
          />
          <GlassStatCard
            label="Prayer Reminders Opened"
            value="82%"
            hint="Last 7 days"
          />
          <GlassStatCard
            label="Quran Sessions"
            value="3,421"
            hint="This month"
          />
        </div>

        <div className="grid gap-6 xl:grid-cols-2">
          <GlassCard>
            <h2 className="text-2xl font-semibold text-white">Feature Usage</h2>
            <p className="mt-3 text-white/70">
              Show analytics for prayer, qibla, Quran, nearby halal places,
              Hijri calendar, and app feature usage here.
            </p>
          </GlassCard>

          <GlassCard>
            <h2 className="text-2xl font-semibold text-white">
              Engagement Summary
            </h2>
            <p className="mt-3 text-white/70">
              Track returning users, session activity, retention, and
              notification interaction here.
            </p>
          </GlassCard>
        </div>
      </div>
    </GlassPage>
  );
}