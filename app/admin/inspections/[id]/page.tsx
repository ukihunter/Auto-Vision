import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Image as ImageIcon,
  UserRound,
  Brain,
  AlertCircle,
} from "lucide-react";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { AdminSidebar } from "../../AdminSidebar";

type PageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function InspectionDetailsPage({ params }: PageProps) {
  const session = await auth();

  if (!session?.user) {
    notFound();
  }

  // Optional but recommended:
  // Only admins should be able to access this page.
  if (session.user.role !== "ADMIN") {
    notFound();
  }

  const { id } = await params;

  const inspection = await prisma.aIInspection.findUnique({
    where: {
      id,
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
        },
      },
    },
  });

  if (!inspection) {
    notFound();
  }

  const createdDate = inspection.createdAt.toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  const updatedDate = inspection.updatedAt.toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  const isCompleted = inspection.status === "COMPLETED";

  return (
    <main className="min-h-screen bg-[#050505] text-white">
      <div className="flex min-h-screen">
        <AdminSidebar />

        <div className="min-w-0 flex-1 lg:pl-[260px]">
          {/* Background glow */}
          <div className="pointer-events-none fixed inset-0 overflow-hidden">
            <div className="absolute left-1/2 top-[-300px] h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-red-900/20 blur-[160px]" />
          </div>

          {/* Header */}
          <header className="relative z-20 border-b border-white/[0.07]">
            <div className="mx-auto flex h-20 max-w-[1600px] items-center px-5 sm:px-6 lg:px-10">
              <Link
                href="/admin/inspections"
                className="flex h-9 w-9 items-center justify-center rounded-md border border-white/10 bg-white/[0.03] transition hover:border-red-500/30 hover:bg-red-500/10"
              >
                <ArrowLeft className="h-4 w-4" />
              </Link>

              <div className="ml-4">
                <p className="text-sm font-semibold tracking-[0.25em]">
                  AUTO-VISION
                </p>

                <p className="mt-0.5 text-[9px] uppercase tracking-[0.2em] text-white/30">
                  Inspection Details
                </p>
              </div>
            </div>
          </header>

          {/* Content */}
          <section className="relative mx-auto max-w-[1600px] px-5 pb-24 pt-10 sm:px-6 lg:px-10">
            {/* Page heading */}
            <div className="mb-8">
              <div className="mb-5 flex items-center gap-3">
                <span className="h-px w-10 bg-red-500" />

                <span className="text-xs uppercase tracking-[0.3em] text-red-400">
                  AI Vehicle Inspection
                </span>
              </div>

              <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
                <div>
                  <h1 className="text-3xl font-semibold tracking-[-0.04em] md:text-5xl">
                    Inspection Details
                    <span className="text-white/30">.</span>
                  </h1>

                  <p className="mt-3 font-mono text-xs text-white/30">
                    {inspection.id}
                  </p>
                </div>

                <StatusBadge status={inspection.status} />
              </div>
            </div>

            {/* Summary cards */}
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <InfoCard
                icon={UserRound}
                label="Submitted By"
                value={inspection.userName ?? "Unknown user"}
                description={inspection.user.email}
              />

              <InfoCard
                icon={Brain}
                label="Inspector"
                value={inspection.inspector}
                description="AI inspection engine"
              />

              <InfoCard
                icon={ImageIcon}
                label="Images"
                value={inspection.imageCount.toString()}
                description="Images submitted"
              />

              <InfoCard
                icon={CalendarDays}
                label="Submitted"
                value={createdDate}
                description="Inspection date"
              />
            </div>

            <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
              {/* Main result */}
              <Card className="overflow-hidden border-white/10 bg-white/[0.025]">
                <div className="border-b border-white/10 px-5 py-5 sm:px-6">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-red-500/20 bg-red-500/10">
                      <ClipboardCheck className="h-4 w-4 text-red-400" />
                    </div>

                    <div>
                      <h2 className="text-sm font-semibold">
                        Inspection Result
                      </h2>

                      <p className="mt-1 text-xs text-white/30">
                        Complete response returned by Gemini Vision AI
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-5 sm:p-6">
                  {inspection.summary && (
                    <div className="mb-6 rounded-xl border border-white/10 bg-black/30 p-5">
                      <p className="mb-2 text-[9px] uppercase tracking-[0.2em] text-red-400">
                        Summary
                      </p>

                      <p className="text-sm leading-7 text-white/70">
                        {inspection.summary}
                      </p>
                    </div>
                  )}

                  <GeminiResult result={inspection.result} />
                </div>
              </Card>

              {/* Metadata */}
              <div className="space-y-6">
                <Card className="border-white/10 bg-white/[0.025]">
                  <div className="p-5">
                    <p className="text-[9px] uppercase tracking-[0.2em] text-white/25">
                      Inspection Information
                    </p>

                    <Separator className="my-5 bg-white/10" />

                    <div className="space-y-5">
                      <MetadataRow
                        label="Inspection ID"
                        value={inspection.id}
                      />

                      <MetadataRow label="User ID" value={inspection.userId} />

                      <MetadataRow
                        label="User"
                        value={inspection.userName ?? "Unknown"}
                      />

                      <MetadataRow
                        label="Inspector"
                        value={inspection.inspector}
                      />

                      <MetadataRow
                        label="Images"
                        value={`${inspection.imageCount}`}
                      />

                      <MetadataRow label="Status" value={inspection.status} />

                      <MetadataRow label="Created" value={createdDate} />

                      <MetadataRow label="Updated" value={updatedDate} />
                    </div>
                  </div>
                </Card>

                <Card className="border-white/10 bg-white/[0.025]">
                  <div className="p-5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03]">
                        <UserRound className="h-4 w-4 text-white/40" />
                      </div>

                      <div>
                        <p className="text-xs font-medium">Submitted User</p>

                        <p className="mt-1 text-[10px] text-white/30">
                          Account information
                        </p>
                      </div>
                    </div>

                    <Separator className="my-5 bg-white/10" />

                    <div className="flex items-center gap-3">
                      {inspection.user.image ? (
                        <img
                          src={inspection.user.image}
                          alt={inspection.user.name ?? "User"}
                          className="h-10 w-10 rounded-full object-cover"
                        />
                      ) : (
                        <div className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.03]">
                          <UserRound className="h-4 w-4 text-white/30" />
                        </div>
                      )}

                      <div className="min-w-0">
                        <p className="truncate text-sm text-white/80">
                          {inspection.user.name ?? "Unnamed user"}
                        </p>

                        <p className="truncate text-xs text-white/30">
                          {inspection.user.email}
                        </p>
                      </div>
                    </div>
                  </div>
                </Card>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

/* ============================================================
   INFO CARD
============================================================ */

function InfoCard({
  icon: Icon,
  label,
  value,
  description,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  description: string;
}) {
  return (
    <Card className="border-white/10 bg-white/[0.025] p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[9px] uppercase tracking-[0.2em] text-white/25">
            {label}
          </p>

          <p className="mt-3 truncate text-sm font-medium text-white/80">
            {value}
          </p>

          <p className="mt-1 truncate text-[10px] text-white/25">
            {description}
          </p>
        </div>

        <Icon className="h-4 w-4 shrink-0 text-white/20" />
      </div>
    </Card>
  );
}

/* ============================================================
   METADATA ROW
============================================================ */

function MetadataRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-5">
      <span className="shrink-0 text-[9px] uppercase tracking-[0.15em] text-white/25">
        {label}
      </span>

      <span className="max-w-[220px] break-all text-right text-xs text-white/60">
        {value}
      </span>
    </div>
  );
}

/* ============================================================
   STATUS
============================================================ */

function StatusBadge({ status }: { status: "COMPLETED" | "FAILED" }) {
  if (status === "COMPLETED") {
    return (
      <Badge
        variant="outline"
        className="gap-1.5 rounded-full border-green-500/20 bg-green-500/10 text-green-400"
      >
        <CheckCircle2 className="h-3 w-3" />
        Completed
      </Badge>
    );
  }

  return (
    <Badge
      variant="outline"
      className="gap-1.5 rounded-full border-red-500/20 bg-red-500/10 text-red-400"
    >
      <AlertCircle className="h-3 w-3" />
      Failed
    </Badge>
  );
}

/* ============================================================
   GEMINI RESULT
============================================================ */

function GeminiResult({ result }: { result: unknown }) {
  if (result === null || result === undefined) {
    return (
      <div className="rounded-xl border border-white/10 bg-black/30 p-5 text-sm text-white/40">
        No inspection result was returned.
      </div>
    );
  }

  if (typeof result === "string") {
    return (
      <div className="whitespace-pre-wrap rounded-xl border border-white/10 bg-black/30 p-5 text-sm leading-7 text-white/70">
        {result}
      </div>
    );
  }

  if (typeof result === "object") {
    return (
      <div className="space-y-3">
        {Object.entries(result as Record<string, unknown>).map(
          ([key, value]) => (
            <ResultField key={key} label={formatLabel(key)} value={value} />
          ),
        )}
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-white/10 bg-black/30 p-5 text-sm text-white/60">
      {String(result)}
    </div>
  );
}

/* ============================================================
   RESULT FIELD
============================================================ */

function ResultField({ label, value }: { label: string; value: unknown }) {
  if (value === null || value === undefined) {
    return null;
  }

  if (Array.isArray(value)) {
    return (
      <div className="rounded-xl border border-white/10 bg-black/30 p-5">
        <p className="mb-3 text-[9px] uppercase tracking-[0.2em] text-red-400">
          {label}
        </p>

        <div className="space-y-2">
          {value.map((item, index) => (
            <div
              key={index}
              className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-3 text-sm text-white/65"
            >
              {typeof item === "object" && item !== null ? (
                <pre className="overflow-x-auto whitespace-pre-wrap text-xs leading-6 text-white/60">
                  {JSON.stringify(item, null, 2)}
                </pre>
              ) : (
                String(item)
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (typeof value === "object") {
    return (
      <div className="rounded-xl border border-white/10 bg-black/30 p-5">
        <p className="mb-3 text-[9px] uppercase tracking-[0.2em] text-red-400">
          {label}
        </p>

        <pre className="overflow-x-auto whitespace-pre-wrap text-xs leading-6 text-white/60">
          {JSON.stringify(value, null, 2)}
        </pre>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-white/10 bg-black/30 p-5">
      <p className="text-[9px] uppercase tracking-[0.2em] text-red-400">
        {label}
      </p>

      <p className="mt-3 text-sm leading-7 text-white/70">{String(value)}</p>
    </div>
  );
}

/* ============================================================
   LABEL FORMATTER
============================================================ */

function formatLabel(value: string) {
  return value
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}
