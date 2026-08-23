import VehicleDetailsPage from "@/components/vehicles/vehicle-details-page";

type PageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function VehiclePage({ params }: PageProps) {
  const { id } = await params;

  return <VehicleDetailsPage vehicleId={id} />;
}
