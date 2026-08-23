"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type ReactNode,
} from "react";

import Link from "next/link";

import {
  AlertCircle,
  ArrowDownUp,
  ArrowLeft,
  CarFront,
  Check,
  CheckCircle2,
  ChevronDown,
  Edit3,
  Eye,
  Form,
  Menu,
  Plus,
  Search,
  SlidersHorizontal,
  Trash2,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { Textarea } from "@/components/ui/textarea";

type VehicleStatus = "ACTIVE" | "DRAFT" | "ARCHIVED";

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
  status: VehicleStatus;
  image: string;
  createdAt: string;
  description: string;
};

type VehicleFormData = {
  brand: string;
  model: string;
  year: number;
  price: string;
  mileage: string;
  fuel: string;
  transmission: string;
  bodyType: string;
  condition: string;
  status: VehicleStatus;
  image: string;
  description: string;
};

type SortType = "latest" | "price-low" | "price-high" | "year";

const statuses: Array<"All" | VehicleStatus> = [
  "All",
  "ACTIVE",
  "DRAFT",
  "ARCHIVED",
];

const bodyTypes = [
  "All",
  "Sedan",
  "Coupe",
  "SUV",
  "Hatchback",
  "Wagon",
  "Pickup",
  "Van",
];

const fuelTypes = ["Petrol", "Diesel", "Hybrid", "Electric"];

const transmissions = ["Automatic", "Manual", "CVT"];

const conditions = ["Excellent", "Very Good", "Good", "Fair"];

const createEmptyForm = (): VehicleFormData => ({
  brand: "",
  model: "",
  year: new Date().getFullYear(),
  price: "",
  mileage: "",
  fuel: "Petrol",
  transmission: "Automatic",
  bodyType: "Sedan",
  condition: "Good",
  status: "DRAFT",
  image: "",
  description: "",
});

const formatPrice = (price: number) => `Rs. ${(price / 1_000_000).toFixed(1)}M`;

export function VehicleManagement() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [mobileOpen, setMobileOpen] = useState(false);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"All" | VehicleStatus>("All");
  const [bodyType, setBodyType] = useState("All");
  const [sort, setSort] = useState<SortType>("latest");

  const [selectedVehicles, setSelectedVehicles] = useState<string[]>([]);

  const [formOpen, setFormOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const [form, setForm] = useState<VehicleFormData>(createEmptyForm());

  const [viewVehicle, setViewVehicle] = useState<Vehicle | null>(null);

  const [deleteVehicleId, setDeleteVehicleId] = useState<string | null>(null);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  /*
   * ============================================================
   * FETCH VEHICLES
   * ============================================================
   */

  const fetchVehicles = useCallback(async () => {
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

      setVehicles(Array.isArray(result.data) ? result.data : []);
    } catch (error) {
      console.error("Failed to load vehicles:", error);
      setVehicles([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchVehicles();
  }, [fetchVehicles]);

  /*
   * ============================================================
   * IMAGE HANDLING
   * ============================================================
   */

  const cleanupImagePreview = useCallback(() => {
    if (imagePreview?.startsWith("blob:")) {
      URL.revokeObjectURL(imagePreview);
    }
  }, [imagePreview]);

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      console.error("Invalid image type");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      console.error("Image must be smaller than 5MB");
      event.target.value = "";
      return;
    }

    cleanupImagePreview();

    const previewUrl = URL.createObjectURL(file);

    setImageFile(file);
    setImagePreview(previewUrl);

    /*
     * The current API expects `image` to be a string URL.
     *
     * We intentionally do not send the File object to the API here
     * because there is currently no upload endpoint in the supplied
     * code.
     *
     * The selected file is therefore used for preview only.
     */
  };

  const handleRemoveImage = () => {
    cleanupImagePreview();

    setImageFile(null);
    setImagePreview(null);

    updateForm("image", "");
  };

  /*
   * ============================================================
   * FILTERING / SORTING
   * ============================================================
   */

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

  /*
   * ============================================================
   * FORM
   * ============================================================
   */

  const updateForm = <K extends keyof VehicleFormData>(
    key: K,
    value: VehicleFormData[K],
  ) => {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  };

  const openCreateModal = () => {
    cleanupImagePreview();

    setImageFile(null);
    setImagePreview(null);

    setEditingVehicle(null);
    setForm(createEmptyForm());
    setFormOpen(true);
  };

  const openEditModal = (vehicle: Vehicle) => {
    cleanupImagePreview();

    setImageFile(null);
    setImagePreview(vehicle.image || null);

    setEditingVehicle(vehicle);

    setForm({
      brand: vehicle.brand,
      model: vehicle.model,
      year: vehicle.year,
      price: String(vehicle.price),
      mileage: String(vehicle.mileage),
      fuel: vehicle.fuel,
      transmission: vehicle.transmission,
      bodyType: vehicle.bodyType,
      condition: vehicle.condition,
      status: vehicle.status,
      image: vehicle.image ?? "",
      description: vehicle.description ?? "",
    });

    setFormOpen(true);
  };

  const closeFormModal = () => {
    if (saving) {
      return;
    }

    cleanupImagePreview();

    setImageFile(null);
    setImagePreview(null);

    setFormOpen(false);
    setEditingVehicle(null);
    setForm(createEmptyForm());
  };

  /*
   * ============================================================
   * CREATE / UPDATE
   * ============================================================
   */

  const saveVehicle = async () => {
    const brand = form.brand.trim();
    const model = form.model.trim();

    if (!brand || !model || !form.price || !form.mileage) {
      return;
    }

    // Image is required when creating a vehicle
    if (!editingVehicle && !imageFile) {
      console.error("Vehicle image is required");
      return;
    }

    const price = Number(form.price);
    const mileage = Number(form.mileage);
    const year = Number(form.year);

    if (
      !Number.isFinite(price) ||
      price < 0 ||
      !Number.isFinite(mileage) ||
      mileage < 0 ||
      !Number.isInteger(year) ||
      year < 1900 ||
      year > new Date().getFullYear() + 1
    ) {
      return;
    }

    try {
      setSaving(true);

      const formData = new FormData();

      formData.append("brand", brand);
      formData.append("model", model);
      formData.append("year", String(year));
      formData.append("price", String(price));
      formData.append("mileage", String(mileage));
      formData.append("fuel", form.fuel);
      formData.append("transmission", form.transmission);
      formData.append("bodyType", form.bodyType);
      formData.append("condition", form.condition);
      formData.append("status", form.status);
      formData.append("description", form.description);

      // Send the actual File to the API
      if (imageFile) {
        formData.append("image", imageFile);
      }

      const url = editingVehicle
        ? `/api/admin/vehicles/${editingVehicle.id}`
        : "/api/admin/vehicles";
      console.log("FORM DESCRIPTION:", JSON.stringify(form.description));
      const method = editingVehicle ? "PATCH" : "POST";

      const response = await fetch(url, {
        method,
        body: formData,
      });
      console.log("DESCRIPTION STATE:", JSON.stringify(form.description));

      for (const [key, value] of formData.entries()) {
        console.log("FORM DATA:", key, value);
      }
      const result = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(result?.message || "Failed to save vehicle");
      }

      await fetchVehicles();
      console.log("FORM DESCRIPTION:", JSON.stringify(form.description));

      for (const [key, value] of formData.entries()) {
        console.log(`${key}:`, value);
      }
      closeFormModal();
    } catch (error) {
      console.error("Failed to save vehicle:", error);
    } finally {
      setSaving(false);
    }
  };

  /*
   * ============================================================
   * SELECTION
   * ============================================================
   */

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

  /*
   * ============================================================
   * DELETE
   * ============================================================
   */

  const deleteVehicle = async (id: string) => {
    try {
      const response = await fetch(`/api/admin/vehicles/${id}`, {
        method: "DELETE",
      });

      const result = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(result?.message || "Failed to delete vehicle");
      }

      setVehicles((current) => current.filter((vehicle) => vehicle.id !== id));

      setSelectedVehicles((current) =>
        current.filter((vehicleId) => vehicleId !== id),
      );

      setDeleteVehicleId(null);
    } catch (error) {
      console.error("Failed to delete vehicle:", error);
    }
  };

  /*
   * ============================================================
   * BULK DELETE
   * ============================================================
   */

  const deleteSelectedVehicles = async () => {
    if (selectedVehicles.length === 0) {
      return;
    }

    try {
      await Promise.all(
        selectedVehicles.map(async (id) => {
          const response = await fetch(`/api/admin/vehicles/${id}`, {
            method: "DELETE",
          });

          if (!response.ok) {
            throw new Error(`Failed to delete vehicle ${id}`);
          }
        }),
      );

      setVehicles((current) =>
        current.filter((vehicle) => !selectedVehicles.includes(vehicle.id)),
      );

      setSelectedVehicles([]);
      setBulkDeleteOpen(false);
    } catch (error) {
      console.error("Failed to delete selected vehicles:", error);

      await fetchVehicles();
    }
  };

  /*
   * ============================================================
   * ARCHIVE
   * ============================================================
   */

  const archiveSelectedVehicles = async () => {
    if (selectedVehicles.length === 0) {
      return;
    }

    try {
      await Promise.all(
        selectedVehicles.map(async (id) => {
          const response = await fetch(`/api/admin/vehicles/${id}`, {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              /*
               * FIX:
               * VehicleStatus uses uppercase values.
               */
              status: "ARCHIVED",
            }),
          });

          if (!response.ok) {
            throw new Error(`Failed to archive vehicle ${id}`);
          }
        }),
      );

      await fetchVehicles();

      setSelectedVehicles([]);
    } catch (error) {
      console.error("Failed to archive selected vehicles:", error);

      await fetchVehicles();
    }
  };

  /*
   * ============================================================
   * FILTERS
   * ============================================================
   */

  const clearFilters = () => {
    setSearch("");
    setStatus("All");
    setBodyType("All");
    setSort("latest");
  };

  /*
   * ============================================================
   * RENDER
   * ============================================================
   */

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#050505] text-white">
      <div className="flex min-h-screen">
        <AdminSidebar
          mobileOpen={mobileOpen}
          onClose={() => setMobileOpen(false)}
        />

        <div className="pointer-events-none fixed inset-0 overflow-hidden">
          <div className="absolute left-1/2 top-[-300px] h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-red-900/20 blur-[160px]" />
        </div>

        <div className="min-h-screen w-full lg:ml-72">
          <header className="relative z-20 border-b border-white/[0.07]">
            <div className="mx-auto flex h-20 w-full max-w-[1600px] items-center justify-between px-4 sm:px-6 lg:px-10">
              <div className="flex min-w-0 items-center gap-3 sm:gap-5">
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

              <Button
                onClick={openCreateModal}
                className="shrink-0 gap-2 bg-white text-black hover:bg-red-500 hover:text-white"
              >
                <Plus className="h-4 w-4" />

                <span className="hidden sm:inline">Add Vehicle</span>
              </Button>
            </div>
          </header>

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
                  Manage the Auto-Vision vehicle inventory, create listings,
                  update vehicle information, control visibility, and maintain
                  your catalogue.
                </p>
              </div>

              <div className="grid grid-cols-3 overflow-hidden rounded-xl border border-white/10 bg-white/[0.025]">
                <Stat label="Total" value={vehicles.length} />

                <Stat
                  label="Active"
                  value={
                    vehicles.filter((vehicle) => vehicle.status === "ACTIVE")
                      .length
                  }
                />

                <Stat
                  label="Drafts"
                  value={
                    vehicles.filter((vehicle) => vehicle.status === "DRAFT")
                      .length
                  }
                />
              </div>
            </div>
          </section>

          <section className="relative mx-auto max-w-[1600px] px-6 pb-24 lg:px-10">
            <Card className="overflow-hidden border-white/10 bg-white/[0.025] shadow-2xl">
              <div className="border-b border-white/10 p-4">
                <div className="flex flex-col gap-4 xl:flex-row xl:items-center">
                  <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/25" />

                    <Input
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="Search vehicle, brand, model or ID..."
                      className="h-11 border-white/10 bg-black/40 pl-11 text-white placeholder:text-white/25 focus-visible:border-red-500 focus-visible:ring-red-500/20"
                    />
                  </div>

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

                {(search || status !== "All" || bodyType !== "All") && (
                  <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4">
                    <div className="flex items-center gap-2 text-xs text-white/35">
                      <SlidersHorizontal className="h-3.5 w-3.5" />
                      Filters applied
                    </div>

                    <button
                      type="button"
                      onClick={clearFilters}
                      className="flex items-center gap-2 text-xs uppercase tracking-wider text-white/50 transition hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" />
                      Clear
                    </button>
                  </div>
                )}
              </div>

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
                      onClick={archiveSelectedVehicles}
                      variant="outline"
                      size="sm"
                      className="border-white/10 bg-transparent text-white hover:bg-white/10"
                    >
                      Archive
                    </Button>

                    <Button
                      onClick={() => setBulkDeleteOpen(true)}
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

              {loading ? (
                <div className="flex min-h-[400px] items-center justify-center">
                  <div className="text-sm text-white/40">
                    Loading vehicles...
                  </div>
                </div>
              ) : (
                <>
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
                              aria-label="Select all vehicles"
                            />
                          </th>

                          <TableHeader>Vehicle</TableHeader>

                          <TableHeader>Price</TableHeader>

                          <TableHeader>Specifications</TableHeader>

                          <TableHeader>Condition</TableHeader>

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
                            onView={() => setViewVehicle(vehicle)}
                            onEdit={() => openEditModal(vehicle)}
                            onDelete={() => setDeleteVehicleId(vehicle.id)}
                          />
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="divide-y divide-white/10 lg:hidden">
                    {filteredVehicles.map((vehicle) => (
                      <MobileVehicleCard
                        key={vehicle.id}
                        vehicle={vehicle}
                        selected={selectedVehicles.includes(vehicle.id)}
                        onToggle={() => toggleVehicle(vehicle.id)}
                        onView={() => setViewVehicle(vehicle)}
                        onEdit={() => openEditModal(vehicle)}
                        onDelete={() => setDeleteVehicleId(vehicle.id)}
                      />
                    ))}
                  </div>

                  {filteredVehicles.length === 0 && (
                    <EmptyState
                      hasVehicles={vehicles.length > 0}
                      hasFilters={Boolean(
                        search || status !== "All" || bodyType !== "All",
                      )}
                      onClear={clearFilters}
                      onAdd={openCreateModal}
                    />
                  )}

                  {filteredVehicles.length > 0 && (
                    <div className="flex flex-col gap-3 border-t border-white/10 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-xs text-white/30">
                        Showing{" "}
                        <span className="text-white/60">
                          {filteredVehicles.length}
                        </span>{" "}
                        of{" "}
                        <span className="text-white/60">{vehicles.length}</span>{" "}
                        vehicles
                      </p>

                      <div className="text-xs text-white/25">
                        Auto-Vision Vehicle Management
                      </div>
                    </div>
                  )}
                </>
              )}
            </Card>
          </section>
        </div>
      </div>

      {formOpen && (
        <VehicleFormModal
          editing={Boolean(editingVehicle)}
          form={form}
          saving={saving}
          imageFile={imageFile}
          imagePreview={imagePreview}
          onImageChange={handleImageChange}
          onRemoveImage={handleRemoveImage}
          onChange={updateForm}
          onClose={closeFormModal}
          onSubmit={saveVehicle}
        />
      )}

      {viewVehicle && (
        <VehicleViewModal
          vehicle={viewVehicle}
          onClose={() => setViewVehicle(null)}
          onEdit={() => {
            const vehicle = viewVehicle;

            setViewVehicle(null);
            openEditModal(vehicle);
          }}
        />
      )}

      {deleteVehicleId && (
        <ConfirmModal
          title="Delete vehicle?"
          description="This action will permanently remove the vehicle from the current inventory."
          confirmLabel="Delete vehicle"
          danger
          onClose={() => setDeleteVehicleId(null)}
          onConfirm={() => deleteVehicle(deleteVehicleId)}
        />
      )}

      {bulkDeleteOpen && (
        <ConfirmModal
          title="Delete selected vehicles?"
          description={`You are about to permanently delete ${
            selectedVehicles.length
          } selected vehicle${selectedVehicles.length !== 1 ? "s" : ""}.`}
          confirmLabel="Delete vehicles"
          danger
          onClose={() => setBulkDeleteOpen(false)}
          onConfirm={deleteSelectedVehicles}
        />
      )}
    </main>
  );
}

/*
|--------------------------------------------------------------------------
| TABLE ROW
|--------------------------------------------------------------------------
*/

function VehicleTableRow({
  vehicle,
  selected,
  onToggle,
  onView,
  onEdit,
  onDelete,
}: {
  vehicle: Vehicle;
  selected: boolean;
  onToggle: () => void;
  onView: () => void;
  onEdit: () => void;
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
          aria-label={`Select ${vehicle.brand} ${vehicle.model}`}
        />
      </td>

      <td className="px-5 py-4">
        <div className="flex items-center gap-4">
          <div className="h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-black">
            {vehicle.image ? (
              <img
                src={vehicle.image}
                alt={`${vehicle.brand} ${vehicle.model}`}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <CarFront className="h-5 w-5 text-white/20" />
              </div>
            )}
          </div>

          <div>
            <p className="text-[9px] uppercase tracking-[0.2em] text-white/30">
              {vehicle.id}
            </p>

            <p className="mt-1 text-sm font-medium text-white">
              {vehicle.brand} {vehicle.model}
            </p>

            <p className="mt-1 text-xs text-white/30">
              {vehicle.year} · {vehicle.bodyType}
            </p>
          </div>
        </div>
      </td>

      <td className="px-5 py-4">
        <p className="text-sm font-medium text-red-400">
          {formatPrice(vehicle.price)}
        </p>

        <p className="mt-1 text-[10px] text-white/25">Listed price</p>
      </td>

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

      <td className="px-5 py-4">
        <ConditionBadge condition={vehicle.condition} />
      </td>

      <td className="px-5 py-4">
        <StatusBadge status={vehicle.status} />
      </td>

      <td className="px-5 py-4">
        <p className="text-xs text-white/40">
          {new Date(vehicle.createdAt).toLocaleDateString()}
        </p>
      </td>

      <td className="px-5 py-4">
        <div className="flex justify-end gap-1">
          <ActionButton label="View" onClick={onView}>
            <Eye className="h-4 w-4" />
          </ActionButton>

          <ActionButton label="Edit" onClick={onEdit}>
            <Edit3 className="h-4 w-4" />
          </ActionButton>

          <ActionButton label="Delete" danger onClick={onDelete}>
            <Trash2 className="h-4 w-4" />
          </ActionButton>
        </div>
      </td>
    </tr>
  );
}

/*
|--------------------------------------------------------------------------
| MOBILE CARD
|--------------------------------------------------------------------------
*/

function MobileVehicleCard({
  vehicle,
  selected,
  onToggle,
  onView,
  onEdit,
  onDelete,
}: {
  vehicle: Vehicle;
  selected: boolean;
  onToggle: () => void;
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="p-4 sm:p-5">
      <div className="flex min-w-0 gap-3 sm:gap-4">
        <input
          type="checkbox"
          checked={selected}
          onChange={onToggle}
          className="mt-1 h-4 w-4 shrink-0 accent-red-500"
          aria-label={`Select ${vehicle.brand} ${vehicle.model}`}
        />

        <div className="h-20 w-24 shrink-0 overflow-hidden rounded-lg bg-black sm:h-20 sm:w-28">
          {vehicle.image ? (
            <img
              src={vehicle.image}
              alt={`${vehicle.brand} ${vehicle.model}`}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <CarFront className="h-5 w-5 text-white/20" />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[8px] uppercase tracking-[0.18em] text-white/30 sm:text-[9px]">
              {vehicle.id}
            </p>

            <StatusBadge status={vehicle.status} />
          </div>

          <h3 className="mt-2 break-words text-sm font-medium leading-5">
            {vehicle.brand} {vehicle.model}
          </h3>

          <p className="text-xs text-white/30">
            {vehicle.year} · {vehicle.bodyType}
          </p>

          <p className="mt-1 text-sm font-medium text-red-400">
            {formatPrice(vehicle.price)}
          </p>
        </div>
      </div>

      <Separator className="my-4 bg-white/10" />

      <div className="grid grid-cols-3 gap-3">
        <MobileStat
          label="Mileage"
          value={`${(vehicle.mileage / 1000).toFixed(1)}K`}
        />

        <MobileStat label="Condition" value={vehicle.condition} />

        <MobileStat label="Fuel" value={vehicle.fuel} />
      </div>

      <div className="mt-5 flex gap-2">
        <Button
          onClick={onView}
          variant="outline"
          className="min-w-0 flex-1 border-white/10 bg-transparent text-white hover:bg-white/10"
        >
          <Eye className="mr-2 h-4 w-4 shrink-0" />
          View
        </Button>

        <Button
          onClick={onEdit}
          variant="outline"
          className="min-w-0 flex-1 border-white/10 bg-transparent text-white hover:bg-white/10"
        >
          <Edit3 className="mr-2 h-4 w-4 shrink-0" />
          Edit
        </Button>

        <Button
          onClick={onDelete}
          variant="outline"
          className="shrink-0 border-red-500/20 bg-transparent text-red-400 hover:bg-red-500 hover:text-white"
          aria-label="Delete vehicle"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

/*
|--------------------------------------------------------------------------
| FORM MODAL
|--------------------------------------------------------------------------
*/

function VehicleFormModal({
  editing,
  form,
  saving,
  imageFile,
  imagePreview,
  onImageChange,
  onRemoveImage,
  onChange,
  onClose,
  onSubmit,
}: {
  editing: boolean;
  form: VehicleFormData;
  saving: boolean;
  imageFile: File | null;
  imagePreview: string | null;
  onImageChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onRemoveImage: () => void;
  onChange: <K extends keyof VehicleFormData>(
    key: K,
    value: VehicleFormData[K],
  ) => void;
  onClose: () => void;
  onSubmit: () => void;
}) {
  return (
    <ModalShell onClose={onClose}>
      <div className="flex max-h-[90vh] flex-col">
        <div className="flex items-start justify-between border-b border-white/10 px-6 py-5">
          <div>
            <p className="text-[10px] uppercase tracking-[0.25em] text-red-400">
              {editing ? "Vehicle Management" : "Inventory"}
            </p>

            <h2 className="mt-1 text-xl font-semibold">
              {editing ? "Edit Vehicle" : "Add Vehicle"}
            </h2>

            <p className="mt-1 text-sm text-white/35">
              {editing
                ? "Update the vehicle information."
                : "Create a new vehicle listing."}
            </p>
          </div>

          {/* <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="flex h-8 w-8 items-center justify-center rounded-md border border-white/10 text-white/40 hover:bg-white/10 hover:text-white disabled:opacity-40"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button> */}
        </div>

        <div className="overflow-y-auto px-6 py-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField label="Brand" required>
              <Input
                value={form.brand}
                onChange={(event) => onChange("brand", event.target.value)}
                placeholder="e.g. BMW"
                className="border-white/10 bg-black/40 text-white"
              />
            </FormField>

            <FormField label="Model" required>
              <Input
                value={form.model}
                onChange={(event) => onChange("model", event.target.value)}
                placeholder="e.g. M4 Competition"
                className="border-white/10 bg-black/40 text-white"
              />
            </FormField>

            <FormField label="Year" required>
              <Input
                type="number"
                value={form.year}
                onChange={(event) =>
                  onChange("year", Number(event.target.value))
                }
                min={1900}
                max={new Date().getFullYear() + 1}
                className="border-white/10 bg-black/40 text-white"
              />
            </FormField>

            <FormField label="Price (LKR)" required>
              <Input
                type="number"
                value={form.price}
                onChange={(event) => onChange("price", event.target.value)}
                placeholder="35000000"
                min={0}
                className="border-white/10 bg-black/40 text-white"
              />
            </FormField>

            <FormField label="Mileage (km)" required>
              <Input
                type="number"
                value={form.mileage}
                onChange={(event) => onChange("mileage", event.target.value)}
                placeholder="15000"
                min={0}
                className="border-white/10 bg-black/40 text-white"
              />
            </FormField>

            <FormField label="Fuel Type">
              <SelectInput
                value={form.fuel}
                onChange={(value) => onChange("fuel", value)}
                options={fuelTypes}
              />
            </FormField>

            <FormField label="Transmission">
              <SelectInput
                value={form.transmission}
                onChange={(value) => onChange("transmission", value)}
                options={transmissions}
              />
            </FormField>

            <FormField label="Body Type">
              <SelectInput
                value={form.bodyType}
                onChange={(value) => onChange("bodyType", value)}
                options={bodyTypes.filter((type) => type !== "All")}
              />
            </FormField>

            <FormField label="Condition">
              <SelectInput
                value={form.condition}
                onChange={(value) => onChange("condition", value)}
                options={conditions}
              />
            </FormField>

            <FormField label="Status">
              <SelectInput
                value={form.status}
                onChange={(value) => onChange("status", value as VehicleStatus)}
                options={["ACTIVE", "DRAFT", "ARCHIVED"]}
              />
            </FormField>

            <FormField label="Description">
              <Textarea
                value={form.description}
                onChange={(event) =>
                  onChange("description", event.target.value)
                }
                placeholder="Enter a description for the vehicle..."
                className="min-h-32 resize-y border-white/10 bg-black/40 text-white"
              />
            </FormField>

            <div className="sm:col-span-2">
              <FormField label="Vehicle Image">
                <div className="space-y-4">
                  {imagePreview ? (
                    <div className="relative overflow-hidden rounded-xl border border-white/10 bg-black/40">
                      <img
                        src={imagePreview}
                        alt="Vehicle preview"
                        className="h-64 w-full object-cover"
                      />

                      <button
                        type="button"
                        onClick={onRemoveImage}
                        className="absolute right-3 top-3 rounded-lg border border-white/10 bg-black/70 px-3 py-2 text-sm text-white backdrop-blur transition hover:bg-red-500/80"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <label
                      htmlFor="vehicle-image"
                      className="flex h-64 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-white/20 bg-black/30 transition hover:border-white/40 hover:bg-white/[0.03]"
                    >
                      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-white/10">
                        <svg
                          className="h-6 w-6 text-white/70"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.5}
                            d="M3 16.5V19a2 2 0 002 2h14a2 2 0 002-2v-2.5M16 8l-4-4m0 0L8 8m4-4v12"
                          />
                        </svg>
                      </div>

                      <p className="text-sm font-medium text-white">
                        Upload vehicle image
                      </p>

                      <p className="mt-1 text-xs text-white/40">
                        PNG, JPG or WEBP · Max 5MB
                      </p>

                      <input
                        id="vehicle-image"
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={onImageChange}
                        className="hidden"
                      />
                    </label>
                  )}

                  {imageFile && (
                    <p className="text-xs text-white/40">
                      Selected: {imageFile.name}
                    </p>
                  )}
                </div>
              </FormField>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-white/10 px-6 py-4">
          <Button
            onClick={onClose}
            disabled={saving}
            variant="outline"
            className="border-white/10 bg-transparent text-white hover:bg-white/10"
          >
            Cancel
          </Button>

          <Button
            onClick={onSubmit}
            disabled={saving}
            className="bg-white text-black hover:bg-red-500 hover:text-white"
          >
            <Check className="mr-2 h-4 w-4" />

            {saving ? "Saving..." : editing ? "Save Changes" : "Create Vehicle"}
          </Button>
        </div>
      </div>
    </ModalShell>
  );
}

/*
|--------------------------------------------------------------------------
| VIEW MODAL
|--------------------------------------------------------------------------
*/

function VehicleViewModal({
  vehicle,
  onClose,
  onEdit,
}: {
  vehicle: Vehicle;
  onClose: () => void;
  onEdit: () => void;
}) {
  return (
    <ModalShell onClose={onClose}>
      <div className="max-h-[90vh] overflow-y-auto">
        <div className="relative aspect-[16/8] overflow-hidden bg-black">
          {vehicle.image ? (
            <img
              src={vehicle.image}
              alt={`${vehicle.brand} ${vehicle.model}`}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <CarFront className="h-16 w-16 text-white/10" />
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/20" />

          <button
            type="button"
            onClick={onClose}
            className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-black/40 text-white/70 backdrop-blur-md hover:bg-white hover:text-black"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="absolute bottom-5 left-6">
            <p className="text-[9px] uppercase tracking-[0.25em] text-white/50">
              {vehicle.id}
            </p>

            <h2 className="mt-1 text-2xl font-semibold">
              {vehicle.brand} {vehicle.model}
            </h2>
          </div>
        </div>

        <div className="p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-white/30">
                Listed Price
              </p>

              <p className="mt-1 text-2xl font-semibold text-red-400">
                {formatPrice(vehicle.price)}
              </p>
            </div>

            <StatusBadge status={vehicle.status} />
          </div>

          <Separator className="my-6 bg-white/10" />

          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3">
            <Detail label="Year" value={String(vehicle.year)} />

            <Detail
              label="Mileage"
              value={`${vehicle.mileage.toLocaleString()} km`}
            />

            <Detail label="Fuel" value={vehicle.fuel} />

            <Detail label="Transmission" value={vehicle.transmission} />

            <Detail label="Body Type" value={vehicle.bodyType} />

            <Detail label="Condition" value={vehicle.condition} />
          </div>

          <div className="mt-6 flex justify-end gap-3">
            <Button
              onClick={onClose}
              variant="outline"
              className="border-white/10 bg-transparent text-white hover:bg-white/10"
            >
              Close
            </Button>

            <Button
              onClick={onEdit}
              className="bg-white text-black hover:bg-red-500 hover:text-white"
            >
              <Edit3 className="mr-2 h-4 w-4" />
              Edit Vehicle
            </Button>
          </div>
        </div>
      </div>
    </ModalShell>
  );
}

/*
|--------------------------------------------------------------------------
| CONFIRM MODAL
|--------------------------------------------------------------------------
*/

function ConfirmModal({
  title,
  description,
  confirmLabel,
  danger = false,
  onClose,
  onConfirm,
}: {
  title: string;
  description: string;
  confirmLabel: string;
  danger?: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <ModalShell onClose={onClose}>
      <div className="p-6">
        <div className="flex h-11 w-11 items-center justify-center rounded-full border border-red-500/20 bg-red-500/10">
          <Trash2 className="h-5 w-5 text-red-400" />
        </div>

        <h2 className="mt-5 text-xl font-semibold">{title}</h2>

        <p className="mt-2 text-sm leading-6 text-white/40">{description}</p>

        <div className="mt-7 flex justify-end gap-3">
          <Button
            onClick={onClose}
            variant="outline"
            className="border-white/10 bg-transparent text-white hover:bg-white/10"
          >
            Cancel
          </Button>

          <Button
            onClick={onConfirm}
            className={
              danger
                ? "bg-red-500 text-white hover:bg-red-600"
                : "bg-white text-black"
            }
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </ModalShell>
  );
}

/*
|--------------------------------------------------------------------------
| COMMON COMPONENTS
|--------------------------------------------------------------------------
*/

function ModalShell({
  children,
  onClose,
}: {
  children: ReactNode;
  onClose: () => void;
}) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-white/10 bg-[#0a0a0afa] shadow-2xl">
        {children}
      </div>
    </div>
  );
}

function FormField({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div>
      <label className="mb-2 block text-[10px] uppercase tracking-[0.18em] text-white/35">
        {label}

        {required && <span className="ml-1 text-red-400">*</span>}
      </label>

      {children}
    </div>
  );
}

function SelectInput({
  value,
  options,
  onChange,
}: {
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 w-full appearance-none rounded-md border border-white/10 bg-black/40 px-3 pr-9 text-sm text-white outline-none focus:border-red-500"
      >
        {options.map((option) => (
          <option key={option} value={option} className="bg-[#0b0b0b]">
            {option}
          </option>
        ))}
      </select>

      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/30" />
    </div>
  );
}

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

function StatusBadge({ status }: { status: VehicleStatus }) {
  const config: Record<
    VehicleStatus,
    {
      label: string;
      icon: typeof CheckCircle2;
      className: string;
    }
  > = {
    ACTIVE: {
      label: "Active",
      icon: CheckCircle2,
      className: "border-green-500/20 bg-green-500/10 text-green-400",
    },

    DRAFT: {
      label: "Draft",
      icon: AlertCircle,
      className: "border-yellow-500/20 bg-yellow-500/10 text-yellow-400",
    },

    ARCHIVED: {
      label: "Archived",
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
      {current.label}
    </Badge>
  );
}

function ConditionBadge({ condition }: { condition: string }) {
  const className =
    condition === "Excellent"
      ? "border-green-500/20 bg-green-500/10 text-green-400"
      : condition === "Very Good"
        ? "border-blue-500/20 bg-blue-500/10 text-blue-400"
        : condition === "Good"
          ? "border-yellow-500/20 bg-yellow-500/10 text-yellow-400"
          : "border-white/10 bg-white/[0.04] text-white/40";

  return (
    <Badge variant="outline" className={`rounded-full ${className}`}>
      {condition}
    </Badge>
  );
}

function ActionButton({
  children,
  label,
  danger,
  onClick,
}: {
  children: ReactNode;
  label: string;
  danger?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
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

function TableHeader({ children }: { children: ReactNode }) {
  return (
    <th className="px-5 py-4 text-left text-[9px] uppercase tracking-[0.2em] text-white/25">
      {children}
    </th>
  );
}

function MobileStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="whitespace-nowrap text-[8px] uppercase tracking-[0.1em] text-white/25 sm:text-[9px] sm:tracking-[0.15em]">
        {label}
      </p>

      <p className="mt-1 truncate text-xs text-white/70">{value}</p>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[9px] uppercase tracking-[0.15em] text-white/25">
        {label}
      </p>

      <p className="mt-1 text-sm text-white/70">{value}</p>
    </div>
  );
}

function EmptyState({
  hasVehicles,
  hasFilters,
  onClear,
  onAdd,
}: {
  hasVehicles: boolean;
  hasFilters: boolean;
  onClear: () => void;
  onAdd: () => void;
}) {
  const isFilteredEmpty = hasVehicles && hasFilters;

  return (
    <div className="flex min-h-[400px] flex-col items-center justify-center px-6 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full border border-white/10 bg-white/[0.03]">
        <CarFront className="h-6 w-6 text-white/20" />
      </div>

      <h3 className="mt-5 text-lg font-medium">
        {isFilteredEmpty ? "No vehicles found" : "No vehicles yet"}
      </h3>

      <p className="mt-2 max-w-sm text-sm leading-6 text-white/35">
        {isFilteredEmpty
          ? "No vehicles match your current search and filter criteria."
          : "Your vehicle inventory is currently empty. Add your first vehicle to get started."}
      </p>

      <div className="mt-6 flex gap-3">
        {isFilteredEmpty ? (
          <Button
            onClick={onClear}
            variant="outline"
            className="border-white/10 bg-transparent text-white hover:bg-white hover:text-black"
          >
            Clear filters
          </Button>
        ) : (
          <Button
            onClick={onAdd}
            className="bg-white text-black hover:bg-red-500 hover:text-white"
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Vehicle
          </Button>
        )}
      </div>
    </div>
  );
}
