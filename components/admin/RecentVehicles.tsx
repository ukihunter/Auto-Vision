"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";

type Vehicle = {
  id: string;
  brand: string;
  model: string;
  year: number;
  price: number;
  status: "ACTIVE" | "DRAFT" | "ARCHIVED";
  image: string | null;
};

export function RecentVehicles() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRecentVehicles = async () => {
      try {
        setLoading(true);

        const response = await fetch("/api/admin/vehicles", {
          method: "GET",
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Failed to fetch vehicles");
        }

        const result = await response.json();

        if (!result.success) {
          throw new Error(result.message || "Failed to fetch vehicles");
        }

        setVehicles(result.data.slice(0, 4));
      } catch (error) {
        console.error("Failed to fetch recent vehicles:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchRecentVehicles();
  }, []);

  const formatPrice = (price: number) => {
    return `Rs. ${new Intl.NumberFormat("en-LK").format(price)}`;
  };

  const formatStatus = (status: Vehicle["status"]) => {
    return status.charAt(0) + status.slice(1).toLowerCase();
  };

  return (
    <div className="rounded-xl border border-white/[0.08] bg-white/[0.025]">
      <div className="flex items-center justify-between border-b border-white/[0.07] p-5">
        <div>
          <p className="text-sm font-medium">Recent vehicles</p>

          <p className="mt-1 text-xs text-white/30">Recently added vehicles.</p>
        </div>

        <Link
          href="/admin/vehicles"
          className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-white/35 transition hover:text-white"
        >
          View all
          <ArrowRight className="h-3 w-3" />
        </Link>
      </div>

      <div className="divide-y divide-white/[0.06]">
        {loading ? (
          <div className="p-5 text-xs text-white/30">Loading vehicles...</div>
        ) : vehicles.length === 0 ? (
          <div className="p-5 text-xs text-white/30">No vehicles found.</div>
        ) : (
          vehicles.map((vehicle) => (
            <Link
              key={vehicle.id}
              href={`/admin/vehicles/${vehicle.id}`}
              className="flex items-center gap-4 p-4 transition hover:bg-white/[0.025]"
            >
              <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-md bg-black">
                {vehicle.image ? (
                  <Image
                    src={vehicle.image}
                    alt={`${vehicle.brand} ${vehicle.model}`}
                    fill
                    className="object-cover"
                    sizes="64px"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[9px] text-white/20">
                    No image
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium">
                  {vehicle.brand} {vehicle.model}
                </p>

                <p className="mt-1 text-[10px] text-white/25">{vehicle.year}</p>
              </div>

              <div className="hidden text-right sm:block">
                <p className="text-xs text-white/70">
                  {formatPrice(vehicle.price)}
                </p>

                <span
                  className={`mt-1 inline-block text-[9px] ${
                    vehicle.status === "ACTIVE"
                      ? "text-emerald-400"
                      : vehicle.status === "DRAFT"
                        ? "text-yellow-400"
                        : "text-white/30"
                  }`}
                >
                  {formatStatus(vehicle.status)}
                </span>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
