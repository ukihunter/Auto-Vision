"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDownUp,
  ArrowLeft,
  CarFront,
  CheckCircle2,
  ChevronDown,
  Edit3,
  Eye,
  MoreHorizontal,
  Plus,
  Search,
  SlidersHorizontal,
  Trash2,
  X,
  AlertCircle,
  Menu,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

type VehicleStatus = "Active" | "Draft" | "Archived";

type Vehicle = {
  id: string;
  brand: string;
  model: string;
  year: number;
  price: number;
  mileage: number;
  fuel: string;
  transmission: string;
  bodyType: string;
  condition: number;
  prediction: number;
  status: VehicleStatus;
  image: string;
  createdAt: string;
};

const initialVehicles: Vehicle[] = [
  {
    id: "AV-001",
    brand: "Porsche",
    model: "911 Carrera",
    year: 2023,
    price: 42500000,
    mileage: 8200,
    fuel: "Petrol",
    transmission: "Automatic",
    bodyType: "Coupe",
    condition: 96,
    prediction: 94,
    status: "Active",
    image:
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=1200&auto=format&fit=crop",
    createdAt: "Aug 18, 2026",
  },
  {
    id: "AV-002",
    brand: "BMW",
    model: "M4 Competition",
    year: 2022,
    price: 36500000,
    mileage: 14200,
    fuel: "Petrol",
    transmission: "Automatic",
    bodyType: "Coupe",
    condition: 93,
    prediction: 91,
    status: "Active",
    image:
      "https://images.unsplash.com/photo-1555215695-3004980ad54e?q=80&w=1200&auto=format&fit=crop",
    createdAt: "Aug 17, 2026",
  },
  {
    id: "AV-003",
    brand: "Mercedes-Benz",
    model: "C-Class AMG",
    year: 2023,
    price: 31800000,
    mileage: 9700,
    fuel: "Petrol",
    transmission: "Automatic",
    bodyType: "Sedan",
    condition: 91,
    prediction: 89,
    status: "Active",
    image:
      "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?q=80&w=1200&auto=format&fit=crop",
    createdAt: "Aug 16, 2026",
  },
  {
    id: "AV-004",
    brand: "Toyota",
    model: "GR Supra",
    year: 2022,
    price: 28900000,
    mileage: 18300,
    fuel: "Petrol",
    transmission: "Automatic",
    bodyType: "Coupe",
    condition: 89,
    prediction: 87,
    status: "Draft",
    image:
      "https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?q=80&w=1200&auto=format&fit=crop",
    createdAt: "Aug 15, 2026",
  },
  {
    id: "AV-005",
    brand: "Audi",
    model: "RS5",
    year: 2021,
    price: 26400000,
    mileage: 22600,
    fuel: "Petrol",
    transmission: "Automatic",
    bodyType: "Coupe",
    condition: 87,
    prediction: 84,
    status: "Active",
    image:
      "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?q=80&w=1200&auto=format&fit=crop",
    createdAt: "Aug 14, 2026",
  },
  {
    id: "AV-006",
    brand: "Tesla",
    model: "Model 3",
    year: 2023,
    price: 22400000,
    mileage: 11900,
    fuel: "Electric",
    transmission: "Automatic",
    bodyType: "Sedan",
    condition: 95,
    prediction: 92,
    status: "Archived",
    image:
      "https://images.unsplash.com/photo-1560958089-b8a1929cea89?q=80&w=1200&auto=format&fit=crop",
    createdAt: "Aug 12, 2026",
  },
];

const formatPrice = (price: number) => `Rs. ${(price / 1_000_000).toFixed(1)}M`;

const statuses: Array<"All" | VehicleStatus> = [
  "All",
  "Active",
  "Draft",
  "Archived",
];

const bodyTypes = ["All", "Sedan", "Coupe", "SUV", "Hatchback"];

export function VehicleManagement() {
  const [vehicles, setVehicles] = useState(initialVehicles);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"All" | VehicleStatus>("All");
  const [bodyType, setBodyType] = useState("All");

  const [sort, setSort] = useState<
    "latest" | "price-low" | "price-high" | "year"
  >("latest");

  const [selectedVehicles, setSelectedVehicles] = useState<string[]>([]);

  const filteredVehicles = useMemo(() => {
    let result = vehicles.filter((vehicle) => {
      const searchMatch = `${vehicle.brand} ${vehicle.model} ${vehicle.id}`
        .toLowerCase()
        .includes(search.toLowerCase());

      const statusMatch = status === "All" || vehicle.status === status;

      const bodyMatch = bodyType === "All" || vehicle.bodyType === bodyType;

      return searchMatch && statusMatch && bodyMatch;
    });

    if (sort === "price-low") {
      result = [...result].sort((a, b) => a.price - b.price);
    }

    if (sort === "price-high") {
      result = [...result].sort((a, b) => b.price - a.price);
    }

    if (sort === "year") {
      result = [...result].sort((a, b) => b.year - a.year);
    }

    if (sort === "latest") {
      result = [...result].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
    }

    return result;
  }, [vehicles, search, status, bodyType, sort]);

  const allVisibleSelected =
    filteredVehicles.length > 0 &&
    filteredVehicles.every((vehicle) => selectedVehicles.includes(vehicle.id));

  const toggleVehicle = (id: string) => {
    setSelectedVehicles((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  };

  const toggleAll = () => {
    if (allVisibleSelected) {
      setSelectedVehicles((current) =>
        current.filter(
          (id) => !filteredVehicles.some((vehicle) => vehicle.id === id),
        ),
      );
      return;
    }

    setSelectedVehicles((current) => [
      ...new Set([
        ...current,
        ...filteredVehicles.map((vehicle) => vehicle.id),
      ]),
    ]);
  };

  const deleteVehicle = (id: string) => {
    setVehicles((current) => current.filter((vehicle) => vehicle.id !== id));

    setSelectedVehicles((current) =>
      current.filter((vehicleId) => vehicleId !== id),
    );
  };

  const clearFilters = () => {
    setSearch("");
    setStatus("All");
    setBodyType("All");
    setSort("latest");
  };

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#050505] text-white">
      <div className="flex min-h-screen">
        <AdminSidebar
          mobileOpen={mobileOpen}
          onClose={() => setMobileOpen(false)}
        />

        <div className="min-h-screen w-full lg:ml-72">
          <header className="relative z-20 border-b border-white/[0.07]">
            <div className="mx-auto flex h-20 w-full max-w-[1600px] items-center justify-between px-4 sm:px-6 lg:px-10">
              {/* Background glow */}
              <div className="pointer-events-none fixed inset-0 overflow-hidden">
                <div className="absolute left-1/2 top-[-300px] h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-red-900/20 blur-[160px]" />
              </div>

              <div className="flex min-w-0 items-center gap-3 sm:gap-5">
                {/* Mobile menu */}
                <button
                  type="button"
                  onClick={() => setMobileOpen(true)}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-white/10 bg-white/[0.03] text-white/70 hover:bg-white/10 lg:hidden"
                  aria-label="Open navigation"
                >
                  <Menu className="h-5 w-5" />
                </button>

                <Link
                  href="/admin"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-white/10 bg-white/[0.03] transition hover:border-red-500/30 hover:bg-red-500/10"
                >
                  <ArrowLeft className="h-4 w-4" />
                </Link>

                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold tracking-[0.25em]">
                    AUTO-VISION
                  </p>

                  <p className="mt-0.5 text-[9px] uppercase tracking-[0.2em] text-white/30">
                    Administration
                  </p>
                </div>
              </div>

              <Link href="/admin/vehicles/new" className="shrink-0">
                <Button className="gap-2 bg-white text-black hover:bg-red-500 hover:text-white">
                  <Plus className="h-4 w-4" />

                  <span className="hidden sm:inline">Add Vehicle</span>
                </Button>
              </Link>
            </div>
          </header>

          {/* Page Header */}
          <section className="relative mx-auto max-w-[1600px] px-6 pb-10 pt-14 lg:px-10">
            <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <div className="mb-5 flex items-center gap-3">
                  <span className="h-px w-10 bg-red-500" />

                  <span className="text-xs uppercase tracking-[0.3em] text-red-400">
                    Vehicle Management
                  </span>
                </div>

                <h1 className="text-4xl font-semibold tracking-[-0.04em] md:text-6xl">
                  Vehicles
                  <span className="text-white/30">.</span>
                </h1>

                <p className="mt-5 max-w-xl text-sm leading-7 text-white/45">
                  Manage the Auto-Vision vehicle inventory, update vehicle
                  information, control visibility, and review AI valuation data.
                </p>
              </div>

              {/* Statistics */}
              <div className="grid w-full grid-cols-3 overflow-hidden rounded-xl border border-white/10 bg-white/[0.025]">
                <Stat label="Total" value={vehicles.length} />

                <Stat
                  label="Active"
                  value={
                    vehicles.filter((vehicle) => vehicle.status === "Active")
                      .length
                  }
                />

                <Stat
                  label="Drafts"
                  value={
                    vehicles.filter((vehicle) => vehicle.status === "Draft")
                      .length
                  }
                />
              </div>
            </div>
          </section>

          {/* Main */}
          <section className="relative mx-auto max-w-[1600px] px-6 pb-24 lg:px-10">
            <Card className="overflow-hidden border-white/10 bg-white/[0.025] shadow-2xl">
              {/* Toolbar */}
              <div className="border-b border-white/10 p-4">
                <div className="flex flex-col gap-4 xl:flex-row xl:items-center">
                  {/* Search */}
                  <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/25" />

                    <Input
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="Search vehicle, brand, model or ID..."
                      className="h-11 border-white/10 bg-black/40 pl-11 text-white placeholder:text-white/25 focus-visible:border-red-500 focus-visible:ring-red-500/20"
                    />
                  </div>

                  {/* Filters */}
                  <div className="grid grid-cols-2 gap-3 sm:flex">
                    <SelectFilter
                      value={status}
                      onChange={(value) =>
                        setStatus(value as "All" | VehicleStatus)
                      }
                      options={statuses}
                    />

                    <SelectFilter
                      value={bodyType}
                      onChange={setBodyType}
                      options={bodyTypes}
                      labelMap={{
                        All: "All Body Types",
                      }}
                    />

                    <Button
                      variant="outline"
                      onClick={() =>
                        setSort((current) =>
                          current === "latest"
                            ? "price-low"
                            : current === "price-low"
                              ? "price-high"
                              : current === "price-high"
                                ? "year"
                                : "latest",
                        )
                      }
                      className="h-11 border-white/10 bg-black/40 text-white hover:bg-white/10"
                    >
                      <ArrowDownUp className="mr-2 h-4 w-4" />

                      <span className="hidden sm:inline">
                        {sort === "latest"
                          ? "Latest"
                          : sort === "price-low"
                            ? "Price: Low"
                            : sort === "price-high"
                              ? "Price: High"
                              : "Newest Year"}
                      </span>
                    </Button>
                  </div>
                </div>

                {/* Active filters */}
                {(search || status !== "All" || bodyType !== "All") && (
                  <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4">
                    <div className="flex items-center gap-2 text-xs text-white/35">
                      <SlidersHorizontal className="h-3.5 w-3.5" />
                      Filters applied
                    </div>

                    <button
                      onClick={clearFilters}
                      className="flex items-center gap-2 text-xs uppercase tracking-wider text-white/50 transition hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" />
                      Clear
                    </button>
                  </div>
                )}
              </div>

              {/* Bulk actions */}
              {selectedVehicles.length > 0 && (
                <div className="flex flex-col gap-3 border-b border-red-500/20 bg-red-500/[0.05] px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs text-white/60">
                    <span className="font-medium text-white">
                      {selectedVehicles.length}
                    </span>{" "}
                    vehicle
                    {selectedVehicles.length !== 1 && "s"} selected
                  </p>

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="border-white/10 bg-transparent text-white hover:bg-white/10"
                    >
                      Archive
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      className="border-red-500/20 bg-transparent text-red-400 hover:bg-red-500 hover:text-white"
                    >
                      <Trash2 className="mr-2 h-3.5 w-3.5" />
                      Delete
                    </Button>
                  </div>
                </div>
              )}

              {/* Desktop Table */}
              <div className="hidden overflow-x-auto lg:block">
                <table className="w-full min-w-[1100px]">
                  <thead>
                    <tr className="border-b border-white/10 bg-white/[0.015]">
                      <th className="w-12 px-5 py-4">
                        <input
                          type="checkbox"
                          checked={allVisibleSelected}
                          onChange={toggleAll}
                          className="h-4 w-4 accent-red-500"
                        />
                      </th>

                      <TableHeader>Vehicle</TableHeader>
                      <TableHeader>Price</TableHeader>
                      <TableHeader>Specifications</TableHeader>
                      <TableHeader>AI Score</TableHeader>
                      <TableHeader>Status</TableHeader>
                      <TableHeader>Added</TableHeader>

                      <th className="px-5 py-4 text-right text-[9px] uppercase tracking-[0.2em] text-white/25">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredVehicles.map((vehicle) => (
                      <VehicleTableRow
                        key={vehicle.id}
                        vehicle={vehicle}
                        selected={selectedVehicles.includes(vehicle.id)}
                        onToggle={() => toggleVehicle(vehicle.id)}
                        onDelete={() => deleteVehicle(vehicle.id)}
                      />
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile / Tablet Cards */}
              <div className="divide-y divide-white/10 lg:hidden">
                {filteredVehicles.map((vehicle) => (
                  <MobileVehicleCard
                    key={vehicle.id}
                    vehicle={vehicle}
                    selected={selectedVehicles.includes(vehicle.id)}
                    onToggle={() => toggleVehicle(vehicle.id)}
                    onDelete={() => deleteVehicle(vehicle.id)}
                  />
                ))}
              </div>

              {/* Empty */}
              {filteredVehicles.length === 0 && (
                <EmptyState onClear={clearFilters} />
              )}

              {/* Footer */}
              {filteredVehicles.length > 0 && (
                <div className="flex flex-col gap-3 border-t border-white/10 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs text-white/30">
                    Showing{" "}
                    <span className="text-white/60">
                      {filteredVehicles.length}
                    </span>{" "}
                    of <span className="text-white/60">{vehicles.length}</span>{" "}
                    vehicles
                  </p>

                  <div className="text-xs text-white/25">
                    Auto-Vision Vehicle Management
                  </div>
                </div>
              )}
            </Card>
          </section>
        </div>
      </div>
    </main>
  );
}

/* ============================================================
   TABLE ROW
============================================================ */

function VehicleTableRow({
  vehicle,
  selected,
  onToggle,
  onDelete,
}: {
  vehicle: Vehicle;
  selected: boolean;
  onToggle: () => void;
  onDelete: () => void;
}) {
  return (
    <tr className="group border-b border-white/[0.06] transition hover:bg-white/[0.025]">
      <td className="px-5 py-4">
        <input
          type="checkbox"
          checked={selected}
          onChange={onToggle}
          className="h-4 w-4 accent-red-500"
        />
      </td>

      {/* Vehicle */}
      <td className="px-5 py-4">
        <div className="flex items-center gap-4">
          <div className="h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-black">
            <img
              src={vehicle.image}
              alt={`${vehicle.brand} ${vehicle.model}`}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
          </div>

          <div>
            <p className="text-[9px] uppercase tracking-[0.2em] text-white/30">
              {vehicle.id}
            </p>

            <p className="mt-1 text-sm font-medium">
              {vehicle.brand} {vehicle.model}
            </p>

            <p className="mt-1 text-xs text-white/30">
              {vehicle.year} · {vehicle.bodyType}
            </p>
          </div>
        </div>
      </td>

      {/* Price */}
      <td className="px-5 py-4">
        <p className="text-sm font-medium text-red-400">
          {formatPrice(vehicle.price)}
        </p>

        <p className="mt-1 text-[10px] text-white/25">Market price</p>
      </td>

      {/* Specifications */}
      <td className="px-5 py-4">
        <div className="space-y-1">
          <p className="text-xs text-white/60">
            {vehicle.fuel} · {vehicle.transmission}
          </p>

          <p className="text-[10px] text-white/30">
            {vehicle.mileage.toLocaleString()} km
          </p>
        </div>
      </td>

      {/* AI */}
      <td className="px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="h-1.5 w-20 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-red-500"
              style={{
                width: `${vehicle.prediction}%`,
              }}
            />
          </div>

          <span className="text-xs text-white/60">{vehicle.prediction}%</span>
        </div>

        <p className="mt-1 text-[9px] uppercase tracking-wider text-white/20">
          AI confidence
        </p>
      </td>

      {/* Status */}
      <td className="px-5 py-4">
        <StatusBadge status={vehicle.status} />
      </td>

      {/* Date */}
      <td className="px-5 py-4">
        <p className="text-xs text-white/40">{vehicle.createdAt}</p>
      </td>

      {/* Actions */}
      <td className="px-5 py-4">
        <div className="flex justify-end gap-1">
          <ActionButton label="View">
            <Eye className="h-4 w-4" />
          </ActionButton>

          <ActionButton label="Edit">
            <Edit3 className="h-4 w-4" />
          </ActionButton>

          <ActionButton label="Delete" danger onClick={onDelete}>
            <Trash2 className="h-4 w-4" />
          </ActionButton>

          <ActionButton label="More">
            <MoreHorizontal className="h-4 w-4" />
          </ActionButton>
        </div>
      </td>
    </tr>
  );
}

/* ============================================================
   MOBILE CARD
============================================================ */

function MobileVehicleCard({
  vehicle,
  selected,
  onToggle,
  onDelete,
}: {
  vehicle: Vehicle;
  selected: boolean;
  onToggle: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="p-4 sm:p-5">
      {/* Vehicle Header */}
      <div className="flex min-w-0 gap-3 sm:gap-4">
        {/* Checkbox */}
        <input
          type="checkbox"
          checked={selected}
          onChange={onToggle}
          className="mt-1 h-4 w-4 shrink-0 accent-red-500"
        />

        {/* Image */}
        <div className="h-20 w-24 shrink-0 overflow-hidden rounded-lg bg-black sm:h-20 sm:w-28">
          <img
            src={vehicle.image}
            alt={`${vehicle.brand} ${vehicle.model}`}
            className="h-full w-full object-cover"
          />
        </div>

        {/* Vehicle Information */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            {/* ID */}
            <p className="text-[8px] uppercase tracking-[0.18em] text-white/30 sm:text-[9px] sm:tracking-[0.2em]">
              {vehicle.id}
            </p>
            {/* Status */}
            <div>
              <StatusBadge status={vehicle.status} />
            </div>
          </div>
          <div className="ml-5 ">
            {/* Name */}
            <h3 className="  break-words text-sm font-medium leading-5">
              {vehicle.brand} {vehicle.model}
            </h3>

            {/* Year / Body */}
            <p className=" text-xs text-white/30">
              {vehicle.year} · {vehicle.bodyType}
            </p>

            {/* Price */}
            <p className=" text-sm font-medium text-red-400">
              {formatPrice(vehicle.price)}
            </p>
          </div>
        </div>
      </div>

      <Separator className="my-4 bg-white/10" />

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <MobileStat
          label="Mileage"
          value={`${(vehicle.mileage / 1000).toFixed(1)}K`}
        />

        <MobileStat label="Condition" value={`${vehicle.condition}%`} />

        <MobileStat label="AI Score" value={`${vehicle.prediction}%`} />
      </div>

      {/* Actions */}
      <div className="mt-5 flex gap-2">
        <Button
          variant="outline"
          className="min-w-0 flex-1 border-white/10 bg-transparent text-white hover:bg-white/10"
        >
          <Eye className="mr-2 h-4 w-4 shrink-0" />
          <span>View</span>
        </Button>

        <Button
          variant="outline"
          className="min-w-0 flex-1 border-white/10 bg-transparent text-white hover:bg-white/10"
        >
          <Edit3 className="mr-2 h-4 w-4 shrink-0" />
          <span>Edit</span>
        </Button>

        <Button
          variant="outline"
          onClick={onDelete}
          className="shrink-0 border-red-500/20 bg-transparent text-red-400 hover:bg-red-500 hover:text-white"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
/* ============================================================
   STAT
============================================================ */

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="relative min-w-0 px-3 py-3 text-center sm:px-5 sm:py-4">
      <p className="truncate text-[8px] uppercase tracking-[0.12em] text-white/30 sm:text-[9px] sm:tracking-[0.2em]">
        {label}
      </p>

      <p className="mt-1 text-lg font-semibold leading-none sm:text-xl">
        {value}
      </p>
    </div>
  );
}

/* ============================================================
   TABLE HEADER
============================================================ */

function TableHeader({ children }: { children: React.ReactNode }) {
  return (
    <th className="px-5 py-4 text-left text-[9px] uppercase tracking-[0.2em] text-white/25">
      {children}
    </th>
  );
}

/* ============================================================
   SELECT FILTER
============================================================ */

function SelectFilter({
  value,
  options,
  onChange,
  labelMap,
}: {
  value: string;
  options: string[];
  onChange: (value: string) => void;
  labelMap?: Record<string, string>;
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 min-w-[130px] appearance-none rounded-md border border-white/10 bg-black/40 px-4 pr-9 text-sm text-white outline-none transition focus:border-red-500"
      >
        {options.map((option) => (
          <option key={option} value={option} className="bg-[#0b0b0b]">
            {labelMap?.[option] ?? option}
          </option>
        ))}
      </select>

      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/30" />
    </div>
  );
}

/* ============================================================
   STATUS
============================================================ */

function StatusBadge({ status }: { status: VehicleStatus }) {
  const config = {
    Active: {
      icon: CheckCircle2,
      className: "border-green-500/20 bg-green-500/10 text-green-400",
    },
    Draft: {
      icon: AlertCircle,
      className: "border-yellow-500/20 bg-yellow-500/10 text-yellow-400",
    },
    Archived: {
      icon: X,
      className: "border-white/10 bg-white/[0.04] text-white/40",
    },
  };

  const current = config[status];
  const Icon = current.icon;

  return (
    <Badge
      variant="outline"
      className={`gap-1.5 rounded-full ${current.className}`}
    >
      <Icon className="h-3 w-3" />
      {status}
    </Badge>
  );
}

/* ============================================================
   ACTION BUTTON
============================================================ */

function ActionButton({
  children,
  label,
  danger,
  onClick,
}: {
  children: React.ReactNode;
  label: string;
  danger?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      title={label}
      className={`flex h-8 w-8 items-center justify-center rounded-md border transition ${
        danger
          ? "border-red-500/10 text-white/30 hover:border-red-500/30 hover:bg-red-500/10 hover:text-red-400"
          : "border-white/10 text-white/30 hover:bg-white/10 hover:text-white"
      }`}
    >
      {children}
    </button>
  );
}

/* ============================================================
   MOBILE STAT
============================================================ */

function MobileStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="whitespace-nowrap text-[8px] uppercase tracking-[0.1em] text-white/25 sm:text-[9px] sm:tracking-[0.15em]">
        {label}
      </p>

      <p className="mt-1 text-xs text-white/70">{value}</p>
    </div>
  );
}

/* ============================================================
   EMPTY STATE
============================================================ */

function EmptyState({ onClear }: { onClear: () => void }) {
  return (
    <div className="flex min-h-[400px] flex-col items-center justify-center px-6 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full border border-white/10 bg-white/[0.03]">
        <CarFront className="h-6 w-6 text-white/20" />
      </div>

      <h3 className="mt-5 text-lg font-medium">No vehicles found</h3>

      <p className="mt-2 max-w-sm text-sm text-white/35">
        No vehicles match your current search and filter criteria.
      </p>

      <Button
        onClick={onClear}
        variant="outline"
        className="mt-6 border-white/10 bg-transparent text-white hover:bg-white hover:text-black"
      >
        Clear filters
      </Button>
    </div>
  );
}
