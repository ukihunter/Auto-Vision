import { prisma } from "@/lib/prisma";
import { InspectionsAccuracy } from "@/components/admin/Inspections/InspectionsAccuracy";

export default async function InspectionsPage() {
  const inspections = await prisma.aIInspection.findMany({
    orderBy: {
      createdAt: "desc",
    },
    select: {
      id: true,
      userId: true,
      userName: true,
      inspector: true,
      imageCount: true,
      summary: true,
      result: true,
      status: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return <InspectionsAccuracy inspections={inspections} />;
}
