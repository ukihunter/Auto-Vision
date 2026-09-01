"use client";

import { ArrowRight, Sparkles } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

type Prediction = {
  id: string;
  brand: string;
  model: string;
  priceMillions: string | number;
  reliability: string;
  createdAt: string;
  user: {
    name: string | null;
  } | null;
};

export function RecentPredictions() {
  const [predictions, setPredictions] = useState<Prediction[]>([]);

  useEffect(() => {
    const loadRecentPredictions = async () => {
      try {
        const response = await fetch("/api/admin/predictions/recent", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Failed to load recent predictions");
        }

        const result = await response.json();

        if (!result.success) {
          throw new Error(
            result.message || "Failed to load recent predictions",
          );
        }

        setPredictions(result.data);
      } catch (error) {
        console.error("Failed to load recent predictions:", error);
      }
    };

    loadRecentPredictions();
  }, []);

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
          <div key={prediction.id} className="flex items-center gap-3 p-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-red-500/15 bg-red-500/10">
              <Sparkles className="h-4 w-4 text-red-400" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium">
                {prediction.brand} {prediction.model}
              </p>

              <p className="mt-1 truncate text-[10px] text-white/25">
                {prediction.user?.name || "Unknown user"}
              </p>
            </div>

            <div className="text-right">
              <p className="text-xs font-medium text-white/75">
                Rs. {Number(prediction.priceMillions).toFixed(1)}M
              </p>

              <p className="mt-1 text-[9px] text-emerald-400">
                {prediction.reliability}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
