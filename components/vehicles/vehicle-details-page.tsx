"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  CarFront,
  Fuel,
  Gauge,
  Calendar,
  Settings2,
  Heart,
  Play,
} from "lucide-react";

import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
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
  condition: string;
  status: string;
  description: string;
  image: string;
  createdAt: string;
  updatedAt: string;
};

type YoutubeVideo = {
  id: string;
  title: string;
  channelTitle: string;
};

type VehicleDetailsPageProps = {
  vehicleId: string;
};

const formatPrice = (price: number) => {
  return `Rs. ${(Number(price) / 1_000_000).toFixed(1)}M`;
};

export default function VehicleDetailsPage({
  vehicleId,
}: VehicleDetailsPageProps) {
  const id = vehicleId;

  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [liked, setLiked] = useState(false);

  const [youtubeVideo, setYoutubeVideo] = useState<YoutubeVideo | null>(null);

  const [youtubeLoading, setYoutubeLoading] = useState(false);
  const [youtubeError, setYoutubeError] = useState<string | null>(null);

  /*
   * Fetch vehicle
   */
  useEffect(() => {
    if (!id) return;

    const fetchVehicle = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(
          `/api/admin/vehicles/${encodeURIComponent(id)}`,
          {
            method: "GET",
            cache: "no-store",
          },
        );

        const result = await response.json().catch(() => null);

        if (!response.ok) {
          throw new Error(result?.message || "Failed to load vehicle");
        }

        setVehicle(result?.data ?? result);
      } catch (error) {
        console.error("Failed to load vehicle:", error);

        setError(
          error instanceof Error ? error.message : "Failed to load vehicle",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchVehicle();
  }, [id]);

  /*
   * Search YouTube after vehicle loads
   */
  useEffect(() => {
    if (!vehicle) return;

    const searchYouTube = async () => {
      try {
        setYoutubeLoading(true);
        setYoutubeError(null);
        setYoutubeVideo(null);

        const query = [
          vehicle.brand,
          vehicle.model,
          vehicle.year,
          "review",
        ].join(" ");

        console.log("Searching YouTube for:", query);

        const response = await fetch(
          `/api/youtube/search?q=${encodeURIComponent(query)}`,
          {
            method: "GET",
            cache: "no-store",
          },
        );

        const result = await response.json().catch(() => null);

        if (!response.ok) {
          throw new Error(result?.message || "Failed to search YouTube");
        }

        if (result?.video) {
          setYoutubeVideo(result.video);
        } else {
          setYoutubeVideo(null);
        }
      } catch (error) {
        console.error("Failed to load YouTube video:", error);

        setYoutubeError(
          error instanceof Error
            ? error.message
            : "Failed to load YouTube video",
        );

        setYoutubeVideo(null);
      } finally {
        setYoutubeLoading(false);
      }
    };

    searchYouTube();
  }, [vehicle]);

  /*
   * Loading
   */
  if (loading) {
    return (
      <main className="min-h-screen bg-[#050505] text-white">
        <header className="relative z-20 border-b border-white/10">
          <Navbar />
        </header>

        <div className="mx-auto flex min-h-[70vh] max-w-7xl items-center justify-center px-6">
          <div className="text-center">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-white/20 border-t-red-500" />

            <p className="mt-4 text-sm text-white/40">Loading vehicle...</p>
          </div>
        </div>

        <Footer />
      </main>
    );
  }

  /*
   * Error / vehicle not found
   */
  if (error || !vehicle) {
    return (
      <main className="min-h-screen bg-[#050505] text-white">
        <header className="relative z-20 border-b border-white/10">
          <Navbar />
        </header>

        <div className="mx-auto flex min-h-[70vh] max-w-7xl items-center justify-center px-6">
          <div className="text-center">
            <CarFront className="mx-auto h-12 w-12 text-white/20" />

            <h1 className="mt-5 text-2xl font-medium">Vehicle not found</h1>

            <p className="mt-2 text-sm text-white/40">
              {error || "This vehicle may no longer be available."}
            </p>

            <Link href="/vehicles">
              <Button className="mt-6 bg-white text-black hover:bg-red-500 hover:text-white">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Vehicles
              </Button>
            </Link>
          </div>
        </div>

        <Footer />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#050505] text-white">
      {/* Background glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-[-300px] h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-red-900/20 blur-[160px]" />
      </div>

      {/* Navigation */}
      <header className="relative z-20 border-b border-white/10">
        <Navbar />
      </header>

      {/* Content */}
      <section className="relative mx-auto max-w-7xl px-6 pb-24 pt-12 lg:px-8">
        {/* Back */}
        <Link
          href="/vehicles"
          className="mb-8 inline-flex items-center gap-2 text-sm text-white/50 transition hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Vehicles
        </Link>

        {/* Vehicle */}
        <div className="grid gap-8 lg:grid-cols-[1.35fr_1fr]">
          {/* Image */}
          <Card className="overflow-hidden border-white/10 bg-white/[0.035]">
            <div className="relative aspect-[16/10] overflow-hidden bg-black">
              <Image
                src={vehicle.image}
                alt={`${vehicle.brand} ${vehicle.model}`}
                fill
                priority
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 60vw"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/10" />

              <div className="absolute bottom-5 left-5">
                <Badge className="border-white/10 bg-black/50 text-white backdrop-blur-md">
                  {vehicle.status}
                </Badge>
              </div>
            </div>
          </Card>

          {/* Main information */}
          <div className="flex flex-col justify-center">
            <p className="text-xs uppercase tracking-[0.3em] text-red-400">
              {vehicle.brand}
            </p>

            <h1 className="mt-3 text-4xl font-semibold tracking-tight md:text-5xl">
              {vehicle.model}
            </h1>

            <div className="mt-5 flex items-center justify-between gap-4">
              <p className="text-3xl font-medium text-red-400">
                {formatPrice(vehicle.price)}
              </p>

              <button
                onClick={() => setLiked((value) => !value)}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] transition hover:bg-white hover:text-black"
                aria-label="Like vehicle"
              >
                <Heart
                  className={`h-5 w-5 ${
                    liked ? "fill-current text-red-500" : ""
                  }`}
                />
              </button>
            </div>

            <Separator className="my-7 bg-white/10" />

            {/* Specs */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              <DetailSpec
                icon={<Calendar className="h-4 w-4" />}
                label="Year"
                value={String(vehicle.year)}
              />

              <DetailSpec
                icon={<Gauge className="h-4 w-4" />}
                label="Mileage"
                value={`${Number(vehicle.mileage).toLocaleString()} km`}
              />

              <DetailSpec
                icon={<Fuel className="h-4 w-4" />}
                label="Fuel"
                value={vehicle.fuel}
              />

              <DetailSpec
                icon={<Settings2 className="h-4 w-4" />}
                label="Transmission"
                value={vehicle.transmission}
              />

              <DetailSpec
                icon={<CarFront className="h-4 w-4" />}
                label="Body Type"
                value={vehicle.bodyType}
              />

              <DetailSpec
                icon={<CarFront className="h-4 w-4" />}
                label="Condition"
                value={vehicle.condition}
              />
            </div>
          </div>
        </div>

        {/* YouTube Video */}
        <Card className="mt-8 overflow-hidden border-white/10 bg-white/[0.035]">
          <div className="p-6 md:p-8">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-500/10">
                <Play className="h-5 w-5 fill-current text-red-500" />
              </div>

              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-red-400">
                  Vehicle Video
                </p>

                <h2 className="mt-1 text-2xl font-medium text-white">
                  Watch this vehicle
                </h2>
              </div>
            </div>

            <p className="mt-3 text-sm text-white/40">
              A related YouTube video for the {vehicle.brand} {vehicle.model}.
            </p>
          </div>

          {/* YouTube loading */}
          {youtubeLoading && (
            <div className="flex aspect-video items-center justify-center bg-black">
              <div className="text-center">
                <div className="mx-auto h-[6] w-8 animate-spin rounded-full border-2 border-white/20 border-t-red-500" />

                <p className="mt-4 text-sm text-white/40">
                  Finding a related video...
                </p>
              </div>
            </div>
          )}

          {/* YouTube video */}
          {!youtubeLoading && youtubeVideo && (
            <>
              <div className="aspect-video w-full bg-black">
                <iframe
                  src={`https://www.youtube.com/embed/${youtubeVideo.id}`}
                  title={youtubeVideo.title}
                  className="h-[600px] w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              </div>

              <div className="border-t border-white/10 p-6 md:p-8">
                <p className="text-sm font-medium text-white/80">
                  {youtubeVideo.title}
                </p>

                <p className="mt-2 text-xs text-white/35">
                  {youtubeVideo.channelTitle}
                </p>
              </div>
            </>
          )}

          {/* No video */}
          {!youtubeLoading && !youtubeVideo && (
            <div className="flex aspect-video items-center justify-center bg-black">
              <div className="max-w-md px-6 text-center">
                <Play className="mx-auto h-10 w-10 text-white/15" />

                <p className="mt-4 text-sm text-white/40">
                  {youtubeError || "No related video found for this vehicle."}
                </p>
              </div>
            </div>
          )}
        </Card>

        {/* Description */}
        <Card className="mt-8 border-white/10 bg-white/[0.035] p-6 md:p-8">
          <p className="text-xs uppercase tracking-[0.25em] text-red-400">
            Vehicle Description
          </p>

          <h2 className="mt-3 text-2xl font-medium text-white">
            About this vehicle
          </h2>

          <p className="mt-5 max-w-4xl whitespace-pre-line text-sm leading-7 text-white/55">
            {vehicle.description || "No description available."}
          </p>
        </Card>

        {/* Additional information */}
        <Card className="mt-5 border-white/10 bg-white/[0.035] p-6 md:p-8">
          <p className="text-xs uppercase tracking-[0.25em] text-white/30">
            Vehicle Information
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <InfoItem label="Brand" value={vehicle.brand} />

            <InfoItem label="Model" value={vehicle.model} />

            <InfoItem label="Status" value={vehicle.status} />

            <InfoItem label="Condition" value={vehicle.condition} />
          </div>
        </Card>
      </section>

      <Footer />
    </main>
  );
}

function DetailSpec({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.025] p-4">
      <div className="flex items-center gap-2 text-white/30">
        {icon}

        <span className="text-[10px] uppercase tracking-wider">{label}</span>
      </div>

      <p className="mt-2 text-sm font-medium text-white/80">{value}</p>
    </div>
  );
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[10px] uppercase tracking-[0.2em] text-white/30">
        {label}
      </p>

      <p className="mt-2 text-sm text-white/75">{value}</p>
    </div>
  );
}
