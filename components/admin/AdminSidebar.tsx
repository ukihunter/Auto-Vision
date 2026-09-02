"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { signOut, useSession } from "next-auth/react";
import {
  BarChart3,
  Bot,
  CarFront,
  ChevronDown,
  ClipboardCheck,
  LayoutDashboard,
  LogOut,
  Settings,
  Target,
  Users,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";

type AdminSidebarProps = {
  mobileOpen: boolean;
  onClose: () => void;
};

const navigation = [
  {
    label: "Dashboard",
    href: "/admin",
    icon: LayoutDashboard,
  },
  {
    label: "Vehicles",
    href: "/admin/vehicles",
    icon: CarFront,
  },
];

const accuracyNavigation = [
  {
    label: "Prediction",
    href: "/admin/predictions",
    icon: BarChart3,
  },
  {
    label: "Inspections",
    href: "/admin/inspections",
    icon: ClipboardCheck,
  },
  {
    label: "AI Assistance",
    href: "/admin/ai-assistant",
    icon: Bot,
  },
];

const secondaryNavigation = [
  {
    label: "Users",
    href: "/admin/users",
    icon: Users,
  },
  // {
  //   label: "Settings",
  //   href: "/admin/settings",
  //   icon: Settings,
  // },
];
const handleLogout = async () => {
  await signOut({
    redirect: false,
  });

  window.location.href = "/";
};
export function AdminSidebar({ mobileOpen, onClose }: AdminSidebarProps) {
  const { data: session, status } = useSession();

  const user = session?.user;
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/admin") {
      return pathname === "/admin";
    }

    return pathname.startsWith(href);
  };

  const accuracyActive = accuracyNavigation.some((item) => isActive(item.href));

  // const [accuracyOpen, setAccuracyOpen] = useState(accuracyActive);
  const [accuracyOpen, setAccuracyOpen] = useState(true);
  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`
          fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col
          border-r border-white/[0.08]
          bg-[#070707]
          transition-transform duration-300
          lg:translate-x-0
          ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        {/* Logo */}
        <div className="flex h-20 items-center justify-between border-b border-white/[0.08] px-6">
          <Link
            href="/"
            onClick={onClose}
            className="text-sm font-semibold tracking-[0.3em] text-white"
          >
            AUTO-VISION
          </Link>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="flex h-8 w-8 items-center justify-center rounded-md text-white/40 transition hover:bg-white/5 hover:text-white lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Admin label */}
        <div className="px-6 pb-3 pt-7">
          <p className="text-[9px] font-medium uppercase tracking-[0.25em] text-white/25">
            Administration
          </p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3">
          {/* Main navigation */}
          {navigation.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`
                  group relative flex h-11 items-center gap-3 rounded-lg px-3
                  text-sm transition-all
                  ${
                    active
                      ? "bg-red-500/10 text-white"
                      : "text-white/45 hover:bg-white/[0.04] hover:text-white"
                  }
                `}
              >
                {active && (
                  <span className="absolute left-0 h-5 w-[2px] rounded-full bg-red-500" />
                )}

                <Icon
                  className={`
                    h-[17px] w-[17px]
                    ${
                      active
                        ? "text-red-400"
                        : "text-white/35 group-hover:text-white/70"
                    }
                  `}
                />

                <span>{item.label}</span>
              </Link>
            );
          })}

          {/* Accuracy section */}
          <div className="pt-1">
            {/* Accuracy parent */}
            <button
              type="button"
              onClick={() => setAccuracyOpen((current) => !current)}
              aria-expanded={accuracyOpen}
              className={`
                group flex h-11 w-full items-center gap-3 rounded-lg px-3
                text-sm transition-all
                ${
                  accuracyActive
                    ? "text-white"
                    : "text-white/45 hover:bg-white/[0.04] hover:text-white"
                }
              `}
            >
              <Target
                className={`
                  h-[17px] w-[17px]
                  ${
                    accuracyActive
                      ? "text-red-400"
                      : "text-white/35 group-hover:text-white/70"
                  }
                `}
              />

              <span>Accuracy</span>

              <ChevronDown
                className={`
                  ml-auto h-4 w-4 text-white/30
                  transition-transform duration-200
                  ${accuracyOpen ? "rotate-180" : ""}
                `}
              />
            </button>

            {/* Accuracy children */}
            <div
              className={`
                grid transition-all duration-200 ease-out
                ${
                  accuracyOpen
                    ? "grid-rows-[1fr] opacity-100"
                    : "grid-rows-[0fr] opacity-0"
                }
              `}
            >
              <div className="overflow-hidden">
                <div className="relative ml-5 border-l border-white/[0.09] py-1">
                  {accuracyNavigation.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(item.href);

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={onClose}
                        className={`
                          group relative ml-3 flex h-10 items-center gap-3
                          rounded-lg px-3 text-sm transition-all
                          ${
                            active
                              ? "bg-red-500/10 text-white"
                              : "text-white/40 hover:bg-white/[0.04] hover:text-white"
                          }
                        `}
                      >
                        {/* Active indicator */}
                        {active && (
                          <span className="absolute -left-[13px] h-5 w-[2px] rounded-full bg-red-500" />
                        )}

                        {/* Tree connector */}
                        <span
                          className={`
                            absolute -left-3 top-1/2 h-px w-3
                            ${active ? "bg-red-500/70" : "bg-white/[0.09]"}
                          `}
                        />

                        <Icon
                          className={`
                            h-4 w-4
                            ${
                              active
                                ? "text-red-400"
                                : "text-white/30 group-hover:text-white/70"
                            }
                          `}
                        />

                        <span>{item.label}</span>

                        {/* AI badge */}
                        {item.label === "AI Assistance" && (
                          <span className="ml-auto rounded-full border border-red-500/20 bg-red-500/10 px-1.5 py-0.5 text-[8px] uppercase tracking-wider text-red-400">
                            AI
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Separator */}
          <div className="my-5 border-t border-white/[0.07]" />

          {/* Secondary navigation */}
          {secondaryNavigation.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`
        group relative flex h-11 items-center gap-3 rounded-lg px-3
        text-sm transition-all
        ${
          active
            ? "bg-red-500/10 text-white"
            : "text-white/45 hover:bg-white/[0.04] hover:text-white"
        }
      `}
              >
                {active && (
                  <span className="absolute left-0 h-5 w-[2px] rounded-full bg-red-500" />
                )}

                <Icon
                  className={`
          h-[17px] w-[17px]
          ${active ? "text-red-400" : "text-white/35 group-hover:text-white/70"}
        `}
                />

                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* System status */}
        <div className="mx-4 mb-4 rounded-xl border border-white/[0.07] bg-white/[0.025] p-4">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-50" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>

            <span className="text-[10px] uppercase tracking-[0.15em] text-white/50">
              Systems operational
            </span>
          </div>

          <p className="mt-2 text-[10px] leading-5 text-white/25">
            AI services and prediction engine are running normally.
          </p>
        </div>

        {/* Logout */}
        <div className="border-t border-white/[0.08] p-3">
          <Button
            variant="ghost"
            onClick={handleLogout}
            className="h-11 w-full justify-start gap-3 text-sm text-white/40 hover:bg-white/[0.04] hover:text-white"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </Button>
        </div>
      </aside>
    </>
  );
}
