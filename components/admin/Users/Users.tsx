"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowDownUp,
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  CircleAlert,
  Menu,
  MoreHorizontal,
  Search,
  ShieldCheck,
  UserCheck,
  UserPlus,
  Users as UsersIcon,
  X,
} from "lucide-react";

import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type UserRole = "Admin" | "Manager" | "Inspector" | "User";
type UserStatus = "Active" | "Suspended" | "Pending";

type User = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  lastActive: string;
  joined: string;
  avatar: string;
};

const initialUsers: User[] = [
  {
    id: "USR-001",
    name: "John Perera",
    email: "john.perera@example.com",
    role: "Admin",
    status: "Active",
    lastActive: "2 min ago",
    joined: "Aug 12, 2026",
    avatar: "JP",
  },
  {
    id: "USR-002",
    name: "Kasun Silva",
    email: "kasun.silva@example.com",
    role: "Inspector",
    status: "Active",
    lastActive: "18 min ago",
    joined: "Aug 08, 2026",
    avatar: "KS",
  },
  {
    id: "USR-003",
    name: "Nimal Fernando",
    email: "nimal.fernando@example.com",
    role: "User",
    status: "Pending",
    lastActive: "Never",
    joined: "Aug 20, 2026",
    avatar: "NF",
  },
  {
    id: "USR-004",
    name: "Amal Wijesinghe",
    email: "amal.w@example.com",
    role: "Manager",
    status: "Active",
    lastActive: "1 hour ago",
    joined: "Jul 28, 2026",
    avatar: "AW",
  },
  {
    id: "USR-005",
    name: "Dilan Jayawardena",
    email: "dilan.j@example.com",
    role: "Inspector",
    status: "Active",
    lastActive: "3 hours ago",
    joined: "Jul 24, 2026",
    avatar: "DJ",
  },
  {
    id: "USR-006",
    name: "Sahan Kumara",
    email: "sahan.k@example.com",
    role: "User",
    status: "Suspended",
    lastActive: "2 days ago",
    joined: "Jul 18, 2026",
    avatar: "SK",
  },
  {
    id: "USR-007",
    name: "Tharindu Bandara",
    email: "tharindu.b@example.com",
    role: "User",
    status: "Active",
    lastActive: "5 hours ago",
    joined: "Jul 15, 2026",
    avatar: "TB",
  },
  {
    id: "USR-008",
    name: "Ruwan De Silva",
    email: "ruwan.d@example.com",
    role: "Manager",
    status: "Active",
    lastActive: "Yesterday",
    joined: "Jul 10, 2026",
    avatar: "RD",
  },
];

const roles: Array<"All" | UserRole> = [
  "All",
  "Admin",
  "Manager",
  "Inspector",
  "User",
];

const statuses: Array<"All" | UserStatus> = [
  "All",
  "Active",
  "Suspended",
  "Pending",
];

function getRoleClass(role: UserRole) {
  switch (role) {
    case "Admin":
      return "border-red-500/20 bg-red-500/10 text-red-400";

    case "Manager":
      return "border-purple-500/20 bg-purple-500/10 text-purple-400";

    case "Inspector":
      return "border-blue-500/20 bg-blue-500/10 text-blue-400";

    default:
      return "border-white/10 bg-white/[0.04] text-white/50";
  }
}

function getStatusClass(status: UserStatus) {
  switch (status) {
    case "Active":
      return "border-emerald-500/20 bg-emerald-500/10 text-emerald-400";

    case "Pending":
      return "border-yellow-500/20 bg-yellow-500/10 text-yellow-400";

    case "Suspended":
      return "border-red-500/20 bg-red-500/10 text-red-400";
  }
}

function MetricCard({
  label,
  value,
  description,
  icon: Icon,
  accent,
}: {
  label: string;
  value: string | number;
  description: string;
  icon: React.ElementType;
  accent: "red" | "green" | "purple" | "blue";
}) {
  const accentClasses = {
    red: "border-red-500/20 bg-red-500/10 text-red-400",
    green: "border-emerald-500/20 bg-emerald-500/10 text-emerald-400",
    purple: "border-purple-500/20 bg-purple-500/10 text-purple-400",
    blue: "border-blue-500/20 bg-blue-500/10 text-blue-400",
  };

  return (
    <div className="rounded-xl border border-white/[0.08] bg-white/[0.025] p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[9px] uppercase tracking-[0.2em] text-white/30">
            {label}
          </p>

          <p className="mt-3 text-2xl font-semibold tracking-tight text-white">
            {value}
          </p>

          <p className="mt-1 text-[10px] text-white/25">{description}</p>
        </div>

        <div
          className={`flex h-10 w-10 items-center justify-center rounded-lg border ${accentClasses[accent]}`}
        >
          <Icon className="h-4 w-4" />
        </div>
      </div>
    </div>
  );
}

function RoleBadge({ role }: { role: UserRole }) {
  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-1 text-[9px] uppercase tracking-[0.12em] ${getRoleClass(
        role,
      )}`}
    >
      {role}
    </span>
  );
}

function StatusBadge({ status }: { status: UserStatus }) {
  const dotClass =
    status === "Active"
      ? "bg-emerald-400"
      : status === "Pending"
        ? "bg-yellow-400"
        : "bg-red-400";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[9px] uppercase tracking-[0.12em] ${getStatusClass(
        status,
      )}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dotClass}`} />
      {status}
    </span>
  );
}

function TableHeader({ children }: { children: React.ReactNode }) {
  return (
    <th className="px-5 py-4 text-left text-[9px] font-medium uppercase tracking-[0.2em] text-white/25">
      {children}
    </th>
  );
}

function UserTableRow({ user }: { user: User }) {
  return (
    <tr className="group border-b border-white/[0.06] transition hover:bg-white/[0.025]">
      <td className="px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-[10px] font-medium text-white/60">
            {user.avatar}
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-white/90">
              {user.name}
            </p>

            <p className="mt-0.5 truncate text-xs text-white/30">
              {user.email}
            </p>

            <p className="mt-0.5 text-[9px] uppercase tracking-wider text-white/20">
              {user.id}
            </p>
          </div>
        </div>
      </td>

      <td className="px-5 py-4">
        <RoleBadge role={user.role} />
      </td>

      <td className="px-5 py-4">
        <StatusBadge status={user.status} />
      </td>

      <td className="px-5 py-4">
        <span className="text-xs text-white/45">{user.lastActive}</span>
      </td>

      <td className="px-5 py-4">
        <span className="text-xs text-white/35">{user.joined}</span>
      </td>

      <td className="px-5 py-4 text-right">
        <button
          type="button"
          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-white/30 transition hover:bg-white/[0.06] hover:text-white"
          aria-label={`Actions for ${user.name}`}
        >
          <MoreHorizontal className="h-4 w-4" />
        </button>
      </td>
    </tr>
  );
}

function MobileUserCard({ user }: { user: User }) {
  return (
    <div className="p-5">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-[10px] font-medium text-white/60">
          {user.avatar}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-white/90">
                {user.name}
              </p>

              <p className="mt-1 truncate text-xs text-white/30">
                {user.email}
              </p>

              <p className="mt-1 text-[9px] uppercase tracking-wider text-white/20">
                {user.id}
              </p>
            </div>

            <button
              type="button"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-white/30 hover:bg-white/[0.05] hover:text-white"
              aria-label={`Actions for ${user.name}`}
            >
              <MoreHorizontal className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <RoleBadge role={user.role} />
            <StatusBadge status={user.status} />
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/[0.06] pt-4">
            <div>
              <p className="text-[8px] uppercase tracking-[0.15em] text-white/20">
                Last Active
              </p>

              <p className="mt-1 text-xs text-white/45">{user.lastActive}</p>
            </div>

            <div>
              <p className="text-[8px] uppercase tracking-[0.15em] text-white/20">
                Joined
              </p>

              <p className="mt-1 text-xs text-white/45">{user.joined}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function SelectFilter({
  value,
  onChange,
  options,
  labelMap = {},
}: {
  value: string;
  onChange: (value: string) => void;
  options: string[];
  labelMap?: Record<string, string>;
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 min-w-[145px] appearance-none rounded-md border border-white/10 bg-black/40 px-3 pr-9 text-xs text-white/60 outline-none transition focus:border-red-500/50"
      >
        {options.map((option) => (
          <option key={option} value={option} className="bg-[#0b0b0b]">
            {labelMap[option] ?? option}
          </option>
        ))}
      </select>

      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/25" />
    </div>
  );
}

function EmptyState({ onClear }: { onClear: () => void }) {
  return (
    <div className="flex min-h-[300px] flex-col items-center justify-center px-6 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03]">
        <UsersIcon className="h-5 w-5 text-white/25" />
      </div>

      <p className="mt-4 text-sm font-medium text-white/60">No users found</p>

      <p className="mt-1 max-w-sm text-xs leading-6 text-white/25">
        Try changing your search query or removing one of the filters.
      </p>

      <Button
        variant="ghost"
        onClick={onClear}
        className="mt-4 text-xs text-white/40 hover:text-white"
      >
        Clear filters
      </Button>
    </div>
  );
}

export function Users() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [users] = useState<User[]>(initialUsers);

  const [search, setSearch] = useState("");
  const [role, setRole] = useState<"All" | UserRole>("All");
  const [status, setStatus] = useState<"All" | UserStatus>("All");
  const [sort, setSort] = useState<"latest" | "name" | "role">("latest");

  const totalUsers = users.length;

  const activeUsers = users.filter((user) => user.status === "Active").length;

  const adminUsers = users.filter((user) => user.role === "Admin").length;

  const pendingUsers = users.filter((user) => user.status === "Pending").length;

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();

    const result = users.filter((user) => {
      const matchesSearch =
        !query ||
        user.name.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query) ||
        user.id.toLowerCase().includes(query);

      const matchesRole = role === "All" || user.role === role;

      const matchesStatus = status === "All" || user.status === status;

      return matchesSearch && matchesRole && matchesStatus;
    });

    return [...result].sort((a, b) => {
      if (sort === "name") {
        return a.name.localeCompare(b.name);
      }

      if (sort === "role") {
        return a.role.localeCompare(b.role);
      }

      return 0;
    });
  }, [users, search, role, status, sort]);

  const clearFilters = () => {
    setSearch("");
    setRole("All");
    setStatus("All");
    setSort("latest");
  };

  const hasFilters = search.trim() !== "" || role !== "All" || status !== "All";

  return (
    <div className="flex min-h-screen bg-[#050505] text-white">
      <AdminSidebar
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      <div className="min-w-0 flex-1 lg:pl-[260px]">
        {/* Background glow */}
        <div className="pointer-events-none fixed inset-0 overflow-hidden">
          <div className="absolute left-1/2 top-[-300px] h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-red-900/20 blur-[160px]" />
        </div>

        {/* Header */}
        <header className="relative z-20 border-b border-white/[0.07]">
          <div className="mx-auto flex h-20 max-w-[1600px] items-center justify-between px-5 sm:px-6 lg:px-10">
            <div className="flex items-center gap-4 sm:gap-5">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="flex h-9 w-9 items-center justify-center rounded-md border border-white/10 bg-white/[0.03] lg:hidden"
                aria-label="Open sidebar"
              >
                <Menu className="h-4 w-4" />
              </button>

              <Link
                href="/admin"
                className="hidden h-9 w-9 items-center justify-center rounded-md border border-white/10 bg-white/[0.03] transition hover:border-red-500/30 hover:bg-red-500/10 lg:flex"
                aria-label="Back to dashboard"
              >
                <ArrowLeft className="h-4 w-4" />
              </Link>

              <div>
                <p className="text-sm font-semibold tracking-[0.25em]">
                  AUTO-VISION
                </p>

                <p className="mt-0.5 text-[9px] uppercase tracking-[0.2em] text-white/30">
                  User Administration
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Page header */}
        <section className="relative mx-auto max-w-[1600px] px-5 pb-10 pt-10 sm:px-6 lg:px-10 lg:pt-12">
          <div className="relative">
            <div className="mb-5 flex items-center gap-3">
              <span className="h-px w-10 bg-red-500" />

              <span className="text-xs uppercase tracking-[0.3em] text-red-400">
                User Management
              </span>
            </div>

            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-red-500/20 bg-red-500/10">
                    <UsersIcon className="h-5 w-5 text-red-400" />
                  </div>

                  <h1 className="text-4xl font-semibold tracking-[-0.04em] md:text-6xl">
                    Users
                    <span className="text-white/30">.</span>
                  </h1>
                </div>

                <p className="mt-5 max-w-2xl text-sm leading-7 text-white/45">
                  Manage user accounts, access roles, account status and
                  activity across the Auto-Vision platform.
                </p>
              </div>

              <Button className="h-11 gap-2 bg-red-600 px-5 text-xs uppercase tracking-[0.12em] hover:bg-red-500">
                <UserPlus className="h-4 w-4" />
                Add User
              </Button>
            </div>
          </div>
        </section>

        {/* Overview */}
        <section className="relative mx-auto max-w-[1600px] px-5 pb-8 sm:px-6 lg:px-10">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <MetricCard
              label="Total Users"
              value={totalUsers}
              description="Registered accounts"
              icon={UsersIcon}
              accent="red"
            />

            <MetricCard
              label="Active Users"
              value={activeUsers}
              description="Currently active"
              icon={UserCheck}
              accent="green"
            />

            <MetricCard
              label="Administrators"
              value={adminUsers}
              description="Admin access"
              icon={ShieldCheck}
              accent="purple"
            />

            <MetricCard
              label="Pending"
              value={pendingUsers}
              description="Awaiting activation"
              icon={CircleAlert}
              accent="blue"
            />
          </div>
        </section>

        {/* Users table */}
        <section className="relative mx-auto max-w-[1600px] px-5 pb-24 sm:px-6 lg:px-10">
          <div className="overflow-hidden rounded-xl border border-white/10 bg-white/[0.025] shadow-2xl">
            {/* Toolbar */}
            <div className="border-b border-white/10 p-4">
              <div className="flex flex-col gap-4 xl:flex-row xl:items-center">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/25" />

                  <Input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search users, email or ID..."
                    className="h-11 border-white/10 bg-black/40 pl-11 text-white placeholder:text-white/25 focus-visible:border-red-500 focus-visible:ring-red-500/20"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3 sm:flex">
                  <SelectFilter
                    value={role}
                    onChange={(value) => setRole(value as "All" | UserRole)}
                    options={roles}
                    labelMap={{
                      All: "All Roles",
                    }}
                  />

                  <SelectFilter
                    value={status}
                    onChange={(value) => setStatus(value as "All" | UserStatus)}
                    options={statuses}
                    labelMap={{
                      All: "All Status",
                    }}
                  />

                  <Button
                    variant="outline"
                    onClick={() =>
                      setSort((current) =>
                        current === "latest"
                          ? "name"
                          : current === "name"
                            ? "role"
                            : "latest",
                      )
                    }
                    className="h-11 border-white/10 bg-black/40 text-white hover:bg-white/10"
                  >
                    <ArrowDownUp className="mr-2 h-4 w-4" />

                    <span className="hidden sm:inline">
                      {sort === "latest"
                        ? "Latest"
                        : sort === "name"
                          ? "Name"
                          : "Role"}
                    </span>
                  </Button>
                </div>
              </div>

              {hasFilters && (
                <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4">
                  <div className="flex items-center gap-2 text-xs text-white/35">
                    <CircleAlert className="h-3.5 w-3.5" />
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

            {/* Desktop table */}
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full min-w-[900px]">
                <thead>
                  <tr className="border-b border-white/10 bg-white/[0.015]">
                    <TableHeader>User</TableHeader>
                    <TableHeader>Role</TableHeader>
                    <TableHeader>Status</TableHeader>
                    <TableHeader>Last Active</TableHeader>
                    <TableHeader>Joined</TableHeader>

                    <th className="px-5 py-4 text-right text-[9px] uppercase tracking-[0.2em] text-white/25">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {filteredUsers.map((user) => (
                    <UserTableRow key={user.id} user={user} />
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="divide-y divide-white/10 lg:hidden">
              {filteredUsers.map((user) => (
                <MobileUserCard key={user.id} user={user} />
              ))}
            </div>

            {/* Empty state */}
            {filteredUsers.length === 0 && (
              <EmptyState onClear={clearFilters} />
            )}

            {/* Footer */}
            {filteredUsers.length > 0 && (
              <div className="flex flex-col gap-3 border-t border-white/10 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-white/30">
                  Showing{" "}
                  <span className="text-white/60">{filteredUsers.length}</span>{" "}
                  of <span className="text-white/60">{users.length}</span> users
                </p>

                <p className="text-xs text-white/25">
                  Auto-Vision User Management
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

export default Users;
