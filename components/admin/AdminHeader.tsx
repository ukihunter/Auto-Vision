"use client";

import { Bell, Menu, Search } from "lucide-react";
import { signOut, useSession } from "next-auth/react";

type AdminHeaderProps = {
  onMenuClick: () => void;
};

export function AdminHeader({ onMenuClick }: AdminHeaderProps) {
  const { data: session, status } = useSession();

  const user = session?.user;
  return (
    <header className="sticky top-0 z-30 h-20 border-b border-white/[0.07] bg-[#050505]/90 backdrop-blur-xl opacity-70">
      <div className="flex h-full items-center justify-between px-5 sm:px-8">
        {/* Mobile menu */}
        <button
          onClick={onMenuClick}
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.025] text-white/60 transition hover:bg-white/[0.05] hover:text-white lg:hidden"
          aria-label="Open navigation"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Search */}
        <div className="hidden max-w-md flex-1 md:block">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/25" />

            <input
              type="search"
              placeholder="Search vehicles, users, predictions..."
              className="h-10 w-full rounded-lg border border-white/[0.07] bg-white/[0.025] pl-10 pr-4 text-sm text-white outline-none transition placeholder:text-white/20 focus:border-red-500/40 focus:ring-2 focus:ring-red-500/10"
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Notification */}
          <button
            className="relative flex h-10 w-10 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.025] text-white/50 transition hover:bg-white/[0.05] hover:text-white"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" />

            <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-red-500" />
          </button>

          {/* Divider */}
          <div className="hidden h-8 w-px bg-white/[0.08] sm:block" />
          {status === "loading" ? (
            <div className="h-9 w-32 animate-pulse rounded-lg bg-white/5" />
          ) : user ? (
            <div className="flex items-center gap-3">
              {/* Admin profile */}
              <div className="flex items-center gap-3">
                <div className="hidden text-right sm:block">
                  <p className="text-xs font-medium text-white">
                    Administrator
                  </p>

                  <p className="mt-0.5 text-[10px] text-white/30">
                    {user.name}
                  </p>
                </div>

                <div className="flex h-9 w-9 items-center justify-center rounded-full border border-red-500/20 bg-red-500/10 text-xs font-semibold text-red-400">
                  {user.image ? (
                    <img
                      src={user.image}
                      alt={user.name ?? "Administrator"}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-xs font-semibold text-red-400">
                      {user.name?.charAt(0).toUpperCase() ?? "A"}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
