"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowDownUp,
  ArrowRight,
  CarFront,
  Fuel,
  Heart,
  Search,
  SlidersHorizontal,
  Gauge,
  Sparkles,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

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
  image: string;
  prediction: number;
  condition: number;
};

const vehicles: Vehicle[] = [
  {
    id: "1",
    brand: "Porsche",
    model: "911 Carrera",
    year: 2023,
    price: 42500000,
    mileage: 8200,
    fuel: "Petrol",
    transmission: "Automatic",
    bodyType: "Coupe",
    image:
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=1600&auto=format&fit=crop",
    prediction: 94,
    condition: 96,
  },
  {
    id: "2",
    brand: "BMW",
    model: "M4 Competition",
    year: 2022,
    price: 36500000,
    mileage: 14200,
    fuel: "Petrol",
    transmission: "Automatic",
    bodyType: "Coupe",
    image:
      "https://images.unsplash.com/photo-1555215695-3004980ad54e?q=80&w=1600&auto=format&fit=crop",
    prediction: 91,
    condition: 93,
  },
  {
    id: "3",
    brand: "Mercedes-Benz",
    model: "C-Class AMG",
    year: 2023,
    price: 31800000,
    mileage: 9700,
    fuel: "Petrol",
    transmission: "Automatic",
    bodyType: "Sedan",
    image:
      "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?q=80&w=1600&auto=format&fit=crop",
    prediction: 89,
    condition: 91,
  },
  {
    id: "4",
    brand: "Toyota",
    model: "GR Supra",
    year: 2022,
    price: 28900000,
    mileage: 18300,
    fuel: "Petrol",
    transmission: "Automatic",
    bodyType: "Coupe",
    image:
      "https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?q=80&w=1600&auto=format&fit=crop",
    prediction: 87,
    condition: 89,
  },
  {
    id: "5",
    brand: "Audi",
    model: "RS5",
    year: 2021,
    price: 26400000,
    mileage: 22600,
    fuel: "Petrol",
    transmission: "Automatic",
    bodyType: "Coupe",
    image:
      "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?q=80&w=1600&auto=format&fit=crop",
    prediction: 84,
    condition: 87,
  },
  {
    id: "6",
    brand: "Tesla",
    model: "Model 3",
    year: 2023,
    price: 22400000,
    mileage: 11900,
    fuel: "Electric",
    transmission: "Automatic",
    bodyType: "Sedan",
    image:
      "https://images.unsplash.com/photo-1560958089-b8a1929cea89?q=80&w=1600&auto=format&fit=crop",
    prediction: 92,
    condition: 95,
  },
];

const brands = [
  "All",
  "Porsche",
  "BMW",
  "Mercedes-Benz",
  "Toyota",
  "Audi",
  "Tesla",
];

const bodyTypes = ["All", "Sedan", "Coupe", "SUV", "Hatchback"];

const formatPrice = (price: number) => {
  return `Rs. ${(price / 1_000_000).toFixed(1)}M`;
};

export function VehiclesPage() {
  const [search, setSearch] = useState("");
  const [selectedBrand, setSelectedBrand] = useState("All");
  const [selectedBodyType, setSelectedBodyType] = useState("All");
  const [sort, setSort] = useState<"latest" | "price-low" | "price-high">(
    "latest",
  );

  const filteredVehicles = useMemo(() => {
    let result = vehicles.filter((vehicle) => {
      const searchMatch = `${vehicle.brand} ${vehicle.model}`
        .toLowerCase()
        .includes(search.toLowerCase());

      const brandMatch =
        selectedBrand === "All" || vehicle.brand === selectedBrand;

      const bodyMatch =
        selectedBodyType === "All" || vehicle.bodyType === selectedBodyType;

      return searchMatch && brandMatch && bodyMatch;
    });

    if (sort === "price-low") {
      result = [...result].sort((a, b) => a.price - b.price);
    }

    if (sort === "price-high") {
      result = [...result].sort((a, b) => b.price - a.price);
    }

    if (sort === "latest") {
      result = [...result].sort((a, b) => b.year - a.year);
    }

    return result;
  }, [search, selectedBrand, selectedBodyType, sort]);

  const clearFilters = () => {
    setSearch("");
    setSelectedBrand("All");
    setSelectedBodyType("All");
    setSort("latest");
  };

  return (
    <main className="min-h-screen bg-[#050505] text-white">
      {/* Background glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-[-300px] h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-red-900/20 blur-[160px]" />
      </div>

      {/* Navigation */}
      <header className="relative z-20 border-b border-white/10">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-8">
          <Link href="/" className="text-sm font-semibold tracking-[0.35em]">
            AUTO-VISION
          </Link>

          <nav className="hidden items-center gap-8 md:flex">
            <Link
              href="/vehicles"
              className="text-xs uppercase tracking-[0.18em] text-white"
            >
              Vehicles
            </Link>

            <Link
              href="/prediction"
              className="text-xs uppercase tracking-[0.18em] text-white/50 transition hover:text-white"
            >
              Prediction
            </Link>

            <Link
              href="/inspection"
              className="text-xs uppercase tracking-[0.18em] text-white/50 transition hover:text-white"
            >
              Inspection
            </Link>

            <Link
              href="/ai-assistant"
              className="text-xs uppercase tracking-[0.18em] text-white/50 transition hover:text-white"
            >
              AI Assistant
            </Link>
          </nav>

          <Link href="/login">
            <Button
              variant="outline"
              className="border-white/20 bg-transparent text-xs uppercase tracking-[0.15em] text-white hover:bg-white hover:text-black"
            >
              Get Started
            </Button>
          </Link>
        </div>
      </header>

      {/* Page header */}
      <section className="relative mx-auto max-w-7xl px-6 pb-12 pt-20 lg:px-8">
        <div className="max-w-3xl">
          <div className="mb-5 flex items-center gap-3">
            <span className="h-px w-10 bg-red-500" />

            <span className="text-xs uppercase tracking-[0.3em] text-red-400">
              Vehicle Intelligence
            </span>
          </div>

          <h1 className="text-5xl font-semibold tracking-[-0.04em] md:text-7xl">
            Find your
            <br />
            <span className="text-white/35">next vehicle.</span>
          </h1>

          <p className="mt-6 max-w-xl text-sm leading-7 text-white/50 md:text-base">
            Explore vehicles analyzed through Auto-Vision intelligence. Compare
            specifications, understand market value, and discover vehicles that
            match your needs.
          </p>
        </div>
      </section>

      {/* Search and filters */}
      <section className="relative mx-auto max-w-7xl px-6 lg:px-8">
        <Card className="border-white/10 bg-white/[0.035] p-4 shadow-2xl backdrop-blur-xl">
          <div className="flex flex-col gap-4 lg:flex-row">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/30" />

              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search make or model..."
                className="h-12 border-white/10 bg-black/40 pl-11 text-white placeholder:text-white/30 focus-visible:ring-red-500"
              />
            </div>

            {/* Brand */}
            <select
              value={selectedBrand}
              onChange={(event) => setSelectedBrand(event.target.value)}
              className="h-12 rounded-md border border-white/10 bg-black/40 px-4 text-sm text-white outline-none focus:border-red-500"
            >
              {brands.map((brand) => (
                <option key={brand} value={brand} className="bg-[#0b0b0b]">
                  {brand === "All" ? "All Brands" : brand}
                </option>
              ))}
            </select>

            {/* Body */}
            <select
              value={selectedBodyType}
              onChange={(event) => setSelectedBodyType(event.target.value)}
              className="h-12 rounded-md border border-white/10 bg-black/40 px-4 text-sm text-white outline-none focus:border-red-500"
            >
              {bodyTypes.map((type) => (
                <option key={type} value={type} className="bg-[#0b0b0b]">
                  {type === "All" ? "All Body Types" : type}
                </option>
              ))}
            </select>

            {/* Sort */}
            <Button
              variant="outline"
              onClick={() =>
                setSort((current) =>
                  current === "latest"
                    ? "price-low"
                    : current === "price-low"
                      ? "price-high"
                      : "latest",
                )
              }
              className="h-12 border-white/10 bg-black/40 text-white hover:bg-white/10"
            >
              <ArrowDownUp className="mr-2 h-4 w-4" />
              {sort === "latest"
                ? "Latest"
                : sort === "price-low"
                  ? "Price: Low"
                  : "Price: High"}
            </Button>
          </div>

          {(search ||
            selectedBrand !== "All" ||
            selectedBodyType !== "All") && (
            <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4">
              <span className="text-xs text-white/40">
                Active filters applied
              </span>

              <button
                onClick={clearFilters}
                className="flex items-center gap-2 text-xs uppercase tracking-wider text-white/60 transition hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
                Clear
              </button>
            </div>
          )}
        </Card>
      </section>

      {/* Results header */}
      <section className="relative mx-auto max-w-7xl px-6 pb-6 pt-12 lg:px-8">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-white/30">
              Available vehicles
            </p>

            <h2 className="mt-2 text-2xl font-medium">
              {filteredVehicles.length} vehicles
            </h2>
          </div>

          <div className="hidden items-center gap-2 text-xs text-white/35 sm:flex">
            <SlidersHorizontal className="h-4 w-4" />
            Intelligent filtering
          </div>
        </div>

        <Separator className="mt-6 bg-white/10" />
      </section>

      {/* Vehicle grid */}
      <section className="relative mx-auto max-w-7xl px-6 pb-24 lg:px-8">
        {filteredVehicles.length > 0 ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredVehicles.map((vehicle) => (
              <VehicleCard key={vehicle.id} vehicle={vehicle} />
            ))}
          </div>
        ) : (
          <div className="flex min-h-[400px] flex-col items-center justify-center rounded-2xl border border-white/10 bg-white/[0.02]">
            <CarFront className="h-10 w-10 text-white/20" />

            <h3 className="mt-5 text-lg font-medium">No vehicles found</h3>

            <p className="mt-2 text-sm text-white/40">
              Try adjusting your search or filters.
            </p>

            <Button
              onClick={clearFilters}
              variant="outline"
              className="mt-6 border-white/15 bg-transparent text-white hover:bg-white hover:text-black"
            >
              Clear filters
            </Button>
          </div>
        )}
      </section>
    </main>
  );
}

function VehicleCard({ vehicle }: { vehicle: Vehicle }) {
  const [liked, setLiked] = useState(false);

  return (
    <Card className="group overflow-hidden border-white/10 bg-white/[0.035] transition duration-500 hover:-translate-y-1 hover:border-red-500/30 hover:bg-white/[0.055]">
      {/* Image */}
      <div className="relative aspect-[16/10] overflow-hidden bg-black">
        <Image
          src={vehicle.image}
          alt={`${vehicle.brand} ${vehicle.model}`}
          fill
          className="object-cover transition duration-700 group-hover:scale-105"
          sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />

        {/* AI score */}
        <div className="absolute left-4 top-4">
          <Badge className="border border-red-500/20 bg-red-500/15 text-red-300 backdrop-blur-md">
            <Sparkles className="mr-1.5 h-3 w-3" />
            {vehicle.prediction}% AI Match
          </Badge>
        </div>

        {/* Like */}
        <button
          onClick={() => setLiked((value) => !value)}
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/30 backdrop-blur-md transition hover:bg-white hover:text-black"
          aria-label="Like vehicle"
        >
          <Heart
            className={`h-4 w-4 ${liked ? "fill-current text-red-500" : ""}`}
          />
        </button>

        {/* Condition */}
        <div className="absolute bottom-4 left-4">
          <span className="text-[10px] uppercase tracking-[0.2em] text-white/50">
            AI Condition
          </span>

          <div className="mt-1 text-sm font-medium">
            {vehicle.condition}/100
          </div>
        </div>
      </div>

      {/* Information */}
      <div className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-white/35">
              {vehicle.brand}
            </p>

            <h3 className="mt-1 text-xl font-medium tracking-tight">
              {vehicle.model}
            </h3>
          </div>

          <div className="text-right">
            <p className="text-[10px] uppercase tracking-[0.15em] text-white/30">
              Estimated
            </p>

            <p className="mt-1 text-sm font-medium text-red-400">
              {formatPrice(vehicle.price)}
            </p>
          </div>
        </div>

        {/* Specs */}
        <div className="mt-6 grid grid-cols-3 gap-3 border-y border-white/10 py-4">
          <Spec
            icon={<Gauge className="h-3.5 w-3.5" />}
            label="Mileage"
            value={`${(vehicle.mileage / 1000).toFixed(1)}K km`}
          />

          <Spec
            icon={<Fuel className="h-3.5 w-3.5" />}
            label="Fuel"
            value={vehicle.fuel}
          />

          <Spec
            icon={<CarFront className="h-3.5 w-3.5" />}
            label="Year"
            value={String(vehicle.year)}
          />
        </div>

        {/* Action */}
        <Link href={`/vehicles/${vehicle.id}`} className="mt-5 block">
          <Button className="h-11 w-full bg-white text-black hover:bg-red-500 hover:text-white">
            View Vehicle
            <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Button>
        </Link>
      </div>
    </Card>
  );
}

function Spec({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div>
      <div className="flex items-center gap-1.5 text-white/30">
        {icon}
        <span className="text-[9px] uppercase tracking-wider">{label}</span>
      </div>

      <p className="mt-1 text-xs text-white/75">{value}</p>
    </div>
  );
}
