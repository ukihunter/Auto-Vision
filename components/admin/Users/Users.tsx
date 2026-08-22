"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

import {
  ArrowDownUp,
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  CircleAlert,
  Loader2,
  Menu,
  MoreHorizontal,
  Search,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserPlus,
  Users as UsersIcon,
  X,
} from "lucide-react";

import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type UserRole = "ADMIN" | "USER";
type UserStatus = "ACTIVE" | "SUSPENDED" | "PENDING";

type User = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  lastActiveAt: string | null;
  createdAt: string;
  avatar: string;
};

type UserForm = {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  status: UserStatus;
};

const emptyForm: UserForm = {
  name: "",
  email: "",
  password: "",
  role: "USER",
  status: "ACTIVE",
};

const roles = ["All", "ADMIN", "USER"] as const;

const statuses = ["All", "ACTIVE", "SUSPENDED", "PENDING"] as const;

function getRoleClass(role: UserRole) {
  return role === "ADMIN"
    ? "border-red-500/20 bg-red-500/10 text-red-400"
    : "border-white/10 bg-white/[0.04] text-white/50";
}

function getStatusClass(status: UserStatus) {
  switch (status) {
    case "ACTIVE":
      return "border-emerald-500/20 bg-emerald-500/10 text-emerald-400";

    case "PENDING":
      return "border-yellow-500/20 bg-yellow-500/10 text-yellow-400";

    case "SUSPENDED":
      return "border-red-500/20 bg-red-500/10 text-red-400";
  }
}

function formatStatus(status: UserStatus) {
  return status.charAt(0) + status.slice(1).toLowerCase();
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  }).format(new Date(value));
}

function formatLastActive(value: string | null) {
  if (!value) {
    return "Never";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Never";
  }

  const diff = Date.now() - date.getTime();
  const minutes = Math.floor(diff / 60_000);

  if (minutes < 1) {
    return "Just now";
  }

  if (minutes < 60) {
    return `${minutes} min ago`;
  }

  const hours = Math.floor(minutes / 60);

  if (hours < 24) {
    return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  }

  const days = Math.floor(hours / 24);

  if (days < 7) {
    return `${days} day${days === 1 ? "" : "s"} ago`;
  }

  return date.toLocaleDateString();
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
    status === "ACTIVE"
      ? "bg-emerald-400"
      : status === "PENDING"
        ? "bg-yellow-400"
        : "bg-red-400";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[9px] uppercase tracking-[0.12em] ${getStatusClass(
        status,
      )}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dotClass}`} />
      {formatStatus(status)}
    </span>
  );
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

function SelectFilter({
  value,
  onChange,
  options,
  labelMap = {},
}: {
  value: string;
  onChange: (value: string) => void;
  options: readonly string[];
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

function UserActions({
  user,
  onEdit,
  onToggleStatus,
  onDelete,
}: {
  user: User;
  onEdit: () => void;
  onToggleStatus: () => void;
  onDelete: () => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-white/30 transition hover:bg-white/[0.06] hover:text-white"
        aria-label={`Actions for ${user.name}`}
      >
        <MoreHorizontal className="h-4 w-4" />
      </button>

      {open && (
        <>
          <button
            type="button"
            className="fixed inset-0 z-30 cursor-default"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
          />

          <div className="absolute right-0 z-40 mt-2 w-44 overflow-hidden rounded-lg border border-white/10 bg-[#101010] p-1 shadow-2xl">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onEdit();
              }}
              className="w-full rounded-md px-3 py-2 text-left text-xs text-white/70 hover:bg-white/[0.06] hover:text-white"
            >
              Edit User
            </button>

            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onToggleStatus();
              }}
              className="w-full rounded-md px-3 py-2 text-left text-xs text-white/70 hover:bg-white/[0.06] hover:text-white"
            >
              {user.status === "SUSPENDED" ? "Activate User" : "Suspend User"}
            </button>

            <div className="my-1 border-t border-white/[0.06]" />

            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onDelete();
              }}
              className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-xs text-red-400 hover:bg-red-500/10"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete User
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function UserTableRow({
  user,
  onEdit,
  onToggleStatus,
  onDelete,
}: {
  user: User;
  onEdit: () => void;
  onToggleStatus: () => void;
  onDelete: () => void;
}) {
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
        <span className="text-xs text-white/45">
          {formatLastActive(user.lastActiveAt)}
        </span>
      </td>

      <td className="px-5 py-4">
        <span className="text-xs text-white/35">
          {formatDate(user.createdAt)}
        </span>
      </td>

      <td className="px-5 py-4 text-right">
        <UserActions
          user={user}
          onEdit={onEdit}
          onToggleStatus={onToggleStatus}
          onDelete={onDelete}
        />
      </td>
    </tr>
  );
}

function UserFormModal({
  open,
  editingUser,
  form,
  setForm,
  saving,
  error,
  onClose,
  onSubmit,
}: {
  open: boolean;
  editingUser: User | null;
  form: UserForm;
  setForm: React.Dispatch<React.SetStateAction<UserForm>>;
  saving: boolean;
  error: string;
  onClose: () => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
}) {
  if (!open) {
    return null;
  }

  const update = <K extends keyof UserForm>(key: K, value: UserForm[K]) => {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  };

  return (
    <div className="fixed inset-0 z-[100] overflow-y-auto bg-black/70 p-4 backdrop-blur-sm sm:p-6">
      <div className="flex min-h-full items-center justify-center">
        <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-white/10 bg-[#0b0b0b] shadow-2xl">
          {/* Header */}
          <div className="flex items-start justify-between gap-4 border-b border-white/10 px-5 py-5 sm:px-7 sm:py-6">
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-[0.2em] text-red-400">
                {editingUser ? "Edit Account" : "Create Account"}
              </p>

              <h2 className="mt-2 text-xl font-semibold text-white sm:text-2xl">
                {editingUser ? "Edit User" : "Add User"}
              </h2>

              <p className="mt-2 text-xs leading-5 text-white/35">
                {editingUser
                  ? "Update account information, access permissions and status."
                  : "Create a new user account and configure access permissions."}
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 text-white/40 transition hover:bg-white/[0.06] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <form onSubmit={onSubmit}>
            <div className="space-y-5 px-5 py-6 sm:px-7 sm:py-7">
              {error && (
                <div className="rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-xs text-red-400">
                  {error}
                </div>
              )}

              {/* Name */}
              <div>
                <label className="mb-2 block text-[10px] uppercase tracking-[0.15em] text-white/35">
                  Name
                </label>

                <Input
                  value={form.name}
                  onChange={(event) => update("name", event.target.value)}
                  placeholder="Uki Hunter"
                  required
                  className="h-11 w-full border-white/10 bg-black/40 text-white placeholder:text-white/20 focus-visible:border-red-500/60 focus-visible:ring-red-500/20"
                />
              </div>

              {/* Email */}
              <div>
                <label className="mb-2 block text-[10px] uppercase tracking-[0.15em] text-white/35">
                  Email
                </label>

                <Input
                  type="email"
                  value={form.email}
                  onChange={(event) => update("email", event.target.value)}
                  placeholder="uki@example.com"
                  required
                  className="h-11 w-full border-white/10 bg-black/40 text-white placeholder:text-white/20 focus-visible:border-red-500/60 focus-visible:ring-red-500/20"
                />
              </div>

              {/* Password */}
              <div>
                <label className="mb-2 block text-[10px] uppercase tracking-[0.15em] text-white/35">
                  Password
                </label>

                <Input
                  type="password"
                  value={form.password}
                  onChange={(event) => update("password", event.target.value)}
                  placeholder={
                    editingUser
                      ? "Leave blank to keep current password"
                      : "Minimum 8 characters"
                  }
                  required={!editingUser}
                  minLength={editingUser ? undefined : 8}
                  className="h-11 w-full border-white/10 bg-black/40 text-white placeholder:text-white/20 focus-visible:border-red-500/60 focus-visible:ring-red-500/20"
                />

                {editingUser && (
                  <p className="mt-2 text-[10px] text-white/25">
                    Leave this field empty if you do not want to change the
                    password.
                  </p>
                )}
              </div>

              {/* Role + Status */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-[10px] uppercase tracking-[0.15em] text-white/35">
                    Role
                  </label>

                  <select
                    value={form.role}
                    onChange={(event) =>
                      update("role", event.target.value as UserRole)
                    }
                    className="h-11 w-full rounded-md border border-white/10 bg-black/40 px-3 text-sm text-white outline-none transition focus:border-red-500/60 focus:ring-2 focus:ring-red-500/10"
                  >
                    <option value="USER" className="bg-[#0b0b0b]">
                      User
                    </option>

                    <option value="ADMIN" className="bg-[#0b0b0b]">
                      Administrator
                    </option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-[10px] uppercase tracking-[0.15em] text-white/35">
                    Status
                  </label>

                  <select
                    value={form.status}
                    onChange={(event) =>
                      update("status", event.target.value as UserStatus)
                    }
                    className="h-11 w-full rounded-md border border-white/10 bg-black/40 px-3 text-sm text-white outline-none transition focus:border-red-500/60 focus:ring-2 focus:ring-red-500/10"
                  >
                    <option value="ACTIVE" className="bg-[#0b0b0b]">
                      Active
                    </option>

                    <option value="PENDING" className="bg-[#0b0b0b]">
                      Pending
                    </option>

                    <option value="SUSPENDED" className="bg-[#0b0b0b]">
                      Suspended
                    </option>
                  </select>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex flex-col-reverse gap-3 border-t border-white/10 bg-white/[0.015] px-5 py-5 sm:flex-row sm:items-center sm:justify-end sm:px-7">
              <Button
                type="submit"
                disabled={saving}
                className="h-11 w-full bg-red-600 px-6 text-xs uppercase tracking-[0.1em] hover:bg-red-500 sm:w-auto"
              >
                {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}

                {editingUser ? "Save Changes" : "Create User"}
              </Button>
            </div>
          </form>
        </div>
      </div>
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

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [role, setRole] = useState<(typeof roles)[number]>("All");
  const [status, setStatus] = useState<(typeof statuses)[number]>("All");

  const [sort, setSort] = useState<"latest" | "name" | "role">("latest");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  const [form, setForm] = useState<UserForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const [pageError, setPageError] = useState("");

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      setPageError("");

      const response = await fetch("/api/admin/users", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to load users");
      }

      setUsers(data.users);
    } catch (error) {
      console.error(error);

      setPageError(
        error instanceof Error ? error.message : "Failed to load users",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadUsers();
  }, [loadUsers]);

  const totalUsers = users.length;

  const activeUsers = users.filter((user) => user.status === "ACTIVE").length;

  const adminUsers = users.filter((user) => user.role === "ADMIN").length;

  const pendingUsers = users.filter((user) => user.status === "PENDING").length;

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

      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [users, search, role, status, sort]);

  const clearFilters = () => {
    setSearch("");
    setRole("All");
    setStatus("All");
    setSort("latest");
  };

  const hasFilters = search.trim() !== "" || role !== "All" || status !== "All";

  const openCreateModal = () => {
    setEditingUser(null);
    setForm(emptyForm);
    setFormError("");
    setModalOpen(true);
  };

  const openEditModal = (user: User) => {
    setEditingUser(user);

    setForm({
      name: user.name,
      email: user.email,
      password: "",
      role: user.role,
      status: user.status,
    });

    setFormError("");
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;

    setModalOpen(false);
    setEditingUser(null);
    setForm(emptyForm);
    setFormError("");
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    try {
      setSaving(true);
      setFormError("");

      const response = await fetch("/api/admin/users", {
        method: editingUser ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(
          editingUser
            ? {
                id: editingUser.id,
                name: form.name,
                email: form.email,
                password: form.password || undefined,
                role: form.role,
                status: form.status,
              }
            : form,
        ),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to save user");
      }

      await loadUsers();
      closeModal();
    } catch (error) {
      console.error(error);

      setFormError(
        error instanceof Error ? error.message : "Failed to save user",
      );
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (user: User) => {
    const nextStatus = user.status === "SUSPENDED" ? "ACTIVE" : "SUSPENDED";

    try {
      const response = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: user.id,
          status: nextStatus,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to update user");
      }

      await loadUsers();
    } catch (error) {
      console.error(error);

      setPageError(
        error instanceof Error ? error.message : "Failed to update user",
      );
    }
  };

  const deleteUser = async (user: User) => {
    const confirmed = window.confirm(
      `Delete ${user.name}? This action cannot be undone.`,
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `/api/admin/users?id=${encodeURIComponent(user.id)}`,
        {
          method: "DELETE",
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to delete user");
      }

      await loadUsers();
    } catch (error) {
      console.error(error);

      setPageError(
        error instanceof Error ? error.message : "Failed to delete user",
      );
    }
  };

  return (
    <div className="flex min-h-screen bg-[#050505] text-white">
      <AdminSidebar
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      <div className="min-w-0 flex-1 lg:pl-[260px]">
        <div className="pointer-events-none fixed inset-0 overflow-hidden">
          <div className="absolute left-1/2 top-[-300px] h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-red-900/20 blur-[160px]" />
        </div>

        <header className="relative z-20 border-b border-white/[0.07]">
          <div className="mx-auto flex h-20 max-w-[1600px] items-center px-5 sm:px-6 lg:px-10">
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

        <section className="relative mx-auto max-w-[1600px] px-5 pb-10 pt-10 sm:px-6 lg:px-10 lg:pt-12">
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
                Manage user accounts, access roles, account status and activity
                across the Auto-Vision platform.
              </p>
            </div>

            <Button
              onClick={openCreateModal}
              className="h-11 gap-2 bg-red-600 px-5 text-xs uppercase tracking-[0.12em] hover:bg-red-500"
            >
              <UserPlus className="h-4 w-4" />
              Add User
            </Button>
          </div>
        </section>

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

        <section className="relative mx-auto max-w-[1600px] px-5 pb-24 sm:px-6 lg:px-10">
          <div className="overflow-hidden rounded-xl border border-white/10 bg-white/[0.025] shadow-2xl">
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
                    onChange={(value) =>
                      setRole(value as (typeof roles)[number])
                    }
                    options={roles}
                    labelMap={{
                      All: "All Roles",
                      ADMIN: "Administrators",
                      USER: "Users",
                    }}
                  />

                  <SelectFilter
                    value={status}
                    onChange={(value) =>
                      setStatus(value as (typeof statuses)[number])
                    }
                    options={statuses}
                    labelMap={{
                      All: "All Status",
                      ACTIVE: "Active",
                      SUSPENDED: "Suspended",
                      PENDING: "Pending",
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

            {pageError && (
              <div className="m-4 flex items-center justify-between rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3">
                <div className="flex items-center gap-2 text-xs text-red-400">
                  <CircleAlert className="h-4 w-4" />
                  {pageError}
                </div>

                <button
                  type="button"
                  onClick={() => setPageError("")}
                  className="text-red-400/60 hover:text-red-400"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            {loading ? (
              <div className="flex min-h-[350px] items-center justify-center">
                <div className="flex items-center gap-3 text-xs text-white/30">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Loading users...
                </div>
              </div>
            ) : filteredUsers.length === 0 ? (
              <EmptyState onClear={clearFilters} />
            ) : (
              <>
                <div className="hidden overflow-x-auto lg:block">
                  <table className="w-full min-w-[900px]">
                    <thead>
                      <tr className="border-b border-white/10 bg-white/[0.015]">
                        <th className="px-5 py-4 text-left text-[9px] font-medium uppercase tracking-[0.2em] text-white/25">
                          User
                        </th>

                        <th className="px-5 py-4 text-left text-[9px] font-medium uppercase tracking-[0.2em] text-white/25">
                          Role
                        </th>

                        <th className="px-5 py-4 text-left text-[9px] font-medium uppercase tracking-[0.2em] text-white/25">
                          Status
                        </th>

                        <th className="px-5 py-4 text-left text-[9px] font-medium uppercase tracking-[0.2em] text-white/25">
                          Last Active
                        </th>

                        <th className="px-5 py-4 text-left text-[9px] font-medium uppercase tracking-[0.2em] text-white/25">
                          Joined
                        </th>

                        <th className="px-5 py-4 text-right text-[9px] uppercase tracking-[0.2em] text-white/25">
                          Action
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredUsers.map((user) => (
                        <UserTableRow
                          key={user.id}
                          user={user}
                          onEdit={() => openEditModal(user)}
                          onToggleStatus={() => toggleStatus(user)}
                          onDelete={() => deleteUser(user)}
                        />
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="divide-y divide-white/10 lg:hidden">
                  {filteredUsers.map((user) => (
                    <div key={user.id} className="p-5">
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

                            <UserActions
                              user={user}
                              onEdit={() => openEditModal(user)}
                              onToggleStatus={() => toggleStatus(user)}
                              onDelete={() => deleteUser(user)}
                            />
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

                              <p className="mt-1 text-xs text-white/45">
                                {formatLastActive(user.lastActiveAt)}
                              </p>
                            </div>

                            <div>
                              <p className="text-[8px] uppercase tracking-[0.15em] text-white/20">
                                Joined
                              </p>

                              <p className="mt-1 text-xs text-white/45">
                                {formatDate(user.createdAt)}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-col gap-3 border-t border-white/10 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs text-white/30">
                    Showing{" "}
                    <span className="text-white/60">
                      {filteredUsers.length}
                    </span>{" "}
                    of <span className="text-white/60">{users.length}</span>{" "}
                    users
                  </p>

                  <p className="text-xs text-white/25">
                    Auto-Vision User Management
                  </p>
                </div>
              </>
            )}
          </div>
        </section>
      </div>

      <UserFormModal
        open={modalOpen}
        editingUser={editingUser}
        form={form}
        setForm={setForm}
        saving={saving}
        error={formError}
        onClose={closeModal}
        onSubmit={handleSubmit}
      />
    </div>
  );
}

export default Users;
