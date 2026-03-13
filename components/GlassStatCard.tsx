type Props = {
  label: string;
  value: string | number;
  hint?: string;
};

export default function GlassStatCard({ label, value, hint }: Props) {
  return (
    <div className="group relative overflow-hidden rounded-[28px] border border-slate-200/80 bg-white/80 p-5 shadow-[0_10px_30px_rgba(15,23,42,0.06)] backdrop-blur-xl transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_36px_rgba(15,23,42,0.08)]">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-0 top-0 h-16 w-28 rounded-full bg-cyan-100/50 blur-2xl" />
        <div className="absolute bottom-0 right-0 h-16 w-24 rounded-full bg-teal-100/40 blur-2xl" />
        <div className="absolute inset-x-0 top-0 h-px bg-white/70" />
      </div>

      <div className="relative z-10">
        <p className="text-sm font-medium text-slate-500">{label}</p>

        <h3 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 md:text-[2rem]">
          {value}
        </h3>

        {hint ? (
          <p className="mt-2 text-xs font-medium text-slate-500">{hint}</p>
        ) : null}
      </div>
    </div>
  );
}