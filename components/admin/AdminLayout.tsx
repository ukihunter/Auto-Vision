"use client";

import { useState } from "react";

import { AdminHeader } from "./AdminHeader";
import { AdminSidebar } from "./AdminSidebar";

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#050505] text-white">
      <AdminSidebar
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      <div className="lg:pl-[260px]">
        <AdminHeader onMenuClick={() => setMobileOpen(true)} />

        <main className="min-h-[calc(100vh-80px)]">{children}</main>
      </div>
    </div>
  );
}
