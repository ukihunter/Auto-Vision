import { ArrowDownRight, ArrowUpRight } from "lucide-react";

type StatCardProps = {
  label: string;
  value: string;
  description: string;
  change: string;
  positive?: boolean;
  icon: React.ReactNode;
};

export function StatCard({
  label,
  value,
  description,
  change,
  positive = true,
  icon,
}: StatCardProps) {
  return (
    <div className="group rounded-xl border border-white/[0.08] bg-white/[0.025] p-5 transition duration-300 hover:border-red-500/20 hover:bg-white/[0.035]">
      <div className="flex items-start justify-between">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.025] text-red-400 transition group-hover:border-red-500/20 group-hover:bg-red-500/10">
          {icon}
        </div>

        <span
          className={`flex items-center gap-1 text-[10px] font-medium ${
            positive ? "text-emerald-400" : "text-red-400"
          }`}
        >
          {positive ? (
            <ArrowUpRight className="h-3 w-3" />
          ) : (
            <ArrowDownRight className="h-3 w-3" />
          )}

          {change}
        </span>
      </div>

      <p className="mt-5 text-[10px] uppercase tracking-[0.18em] text-white/30">
        {label}
      </p>

      <p className="mt-2 text-2xl font-semibold tracking-tight text-white">
        {value}
      </p>

      <p className="mt-1 text-[10px] text-white/25">{description}</p>
    </div>
  );
}
