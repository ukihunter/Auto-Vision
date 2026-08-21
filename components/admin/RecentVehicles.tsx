import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const vehicles = [
  {
    id: "1",
    brand: "Porsche",
    model: "911 Carrera",
    year: 2023,
    price: "Rs. 42.5M",
    status: "Active",
    image:
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=400&auto=format&fit=crop",
  },
  {
    id: "2",
    brand: "BMW",
    model: "M4 Competition",
    year: 2022,
    price: "Rs. 36.5M",
    status: "Active",
    image:
      "https://images.unsplash.com/photo-1555215695-3004980ad54e?q=80&w=400&auto=format&fit=crop",
  },
  {
    id: "3",
    brand: "Mercedes-Benz",
    model: "C-Class AMG",
    year: 2023,
    price: "Rs. 31.8M",
    status: "Review",
    image:
      "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?q=80&w=400&auto=format&fit=crop",
  },
  {
    id: "4",
    brand: "Toyota",
    model: "GR Supra",
    year: 2022,
    price: "Rs. 28.9M",
    status: "Active",
    image:
      "https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?q=80&w=400&auto=format&fit=crop",
  },
];

export function RecentVehicles() {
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
        {vehicles.map((vehicle) => (
          <Link
            key={vehicle.id}
            href={`/admin/vehicles/${vehicle.id}`}
            className="flex items-center gap-4 p-4 transition hover:bg-white/[0.025]"
          >
            <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-md bg-black">
              <Image
                src={vehicle.image}
                alt={`${vehicle.brand} ${vehicle.model}`}
                fill
                className="object-cover"
                sizes="64px"
              />
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium">
                {vehicle.brand} {vehicle.model}
              </p>

              <p className="mt-1 text-[10px] text-white/25">{vehicle.year}</p>
            </div>

            <div className="hidden text-right sm:block">
              <p className="text-xs text-white/70">{vehicle.price}</p>

              <span
                className={`mt-1 inline-block text-[9px] ${
                  vehicle.status === "Active"
                    ? "text-emerald-400"
                    : "text-yellow-400"
                }`}
              >
                {vehicle.status}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
