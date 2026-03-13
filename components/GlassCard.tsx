import { ReactNode } from "react";

type Props = {
  children: ReactNode;
  className?: string;
};

export default function GlassCard({ children, className = "" }: Props) {
  return (
    <div
      className={`relative overflow-hidden rounded-[28px] border border-slate-200/80 bg-white/80 p-6 shadow-[0_10px_30px_rgba(15,23,42,0.06)] backdrop-blur-xl ${className}`}
    >
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-0 top-0 h-16 w-32 rounded-full bg-cyan-100/40 blur-2xl" />
        <div className="absolute bottom-0 right-0 h-20 w-28 rounded-full bg-teal-100/30 blur-2xl" />
        <div className="absolute inset-x-0 top-0 h-px bg-white/80" />
      </div>

      <div className="relative z-10">{children}</div>
    </div>
  );
}