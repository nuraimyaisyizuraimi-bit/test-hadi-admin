import GlassPage from "@/components/GlassPage";
import GlassCard from "@/components/GlassCard";

export default function HijriCalendarPage() {
  return (
    <GlassPage
      title="Hijri Calendar"
      subtitle="Manage Islamic dates, events, and reminders"
    >
      <div className="grid gap-6 xl:grid-cols-2">
        <GlassCard>
          <h2 className="text-2xl font-semibold text-white">Hijri Events</h2>
          <p className="mt-3 text-white/70">
            Manage Islamic dates, events, and reminders such as Ramadan, Eid,
            Arafah, and other important Hijri calendar entries.
          </p>
        </GlassCard>

        <GlassCard>
          <h2 className="text-2xl font-semibold text-white">
            Calendar Controls
          </h2>
          <p className="mt-3 text-white/70">
            Add, edit, publish, archive, and organize Hijri calendar records for
            the HADI app.
          </p>
        </GlassCard>
      </div>
    </GlassPage>
  );
}