import { ArrowRight, Sparkles } from "lucide-react";
import Link from "next/link";

const predictions = [
  {
    vehicle: "Toyota Prius",
    user: "Kasun Perera",
    value: "Rs. 8.2M",
    confidence: 94,
  },
  {
    vehicle: "Honda Vezel",
    user: "Nimal Silva",
    value: "Rs. 9.8M",
    confidence: 91,
  },
  {
    vehicle: "BMW 320i",
    user: "David Fernando",
    value: "Rs. 17.4M",
    confidence: 88,
  },
  {
    vehicle: "Suzuki Wagon R",
    user: "Amal Jayasinghe",
    value: "Rs. 6.1M",
    confidence: 96,
  },
];

export function RecentPredictions() {
  return (
    <div className="rounded-xl border border-white/[0.08] bg-white/[0.025]">
      <div className="flex items-center justify-between border-b border-white/[0.07] p-5">
        <div>
          <p className="text-sm font-medium">Recent predictions</p>

          <p className="mt-1 text-xs text-white/30">Latest AI valuations.</p>
        </div>

        <Link
          href="/admin/predictions"
          className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-white/35 transition hover:text-white"
        >
          View all
          <ArrowRight className="h-3 w-3" />
        </Link>
      </div>

      <div className="divide-y divide-white/[0.06]">
        {predictions.map((prediction) => (
          <div
            key={`${prediction.vehicle}-${prediction.user}`}
            className="flex items-center gap-3 p-4"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-red-500/15 bg-red-500/10">
              <Sparkles className="h-4 w-4 text-red-400" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium">
                {prediction.vehicle}
              </p>

              <p className="mt-1 truncate text-[10px] text-white/25">
                {prediction.user}
              </p>
            </div>

            <div className="text-right">
              <p className="text-xs font-medium text-white/75">
                {prediction.value}
              </p>

              <p className="mt-1 text-[9px] text-emerald-400">
                {prediction.confidence}% confidence
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
