"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { signOut, useSession } from "next-auth/react";

import { Button } from "@/components/ui/button";

const navigation = [
  {
    name: "Vehicles",
    href: "/vehicles",
  },
  {
    name: "Prediction",
    href: "/prediction",
  },
  {
    name: "Inspection",
    href: "/inspection",
  },
  {
    name: "AI Assistant",
    href: "/ai-assistant",
  },
];

export function Navbar() {
  const { data: session, status } = useSession();
  const user = session?.user;
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === "/") {
      return pathname === "/";
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  return (
    <header className="relative z-50 border-b border-white/10 bg-[#050505]/10 backdrop-blur-xl">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-8">
        {/* Logo */}
        <Link
          href="/"
          onClick={closeMobileMenu}
          className="text-sm font-semibold tracking-[0.35em] text-white"
        >
          AUTO-VISION
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-8 md:flex">
          {navigation.map((item) => {
            const active = isActive(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`
                  text-xs
                  uppercase
                  tracking-[0.18em]
                  transition-colors
                  ${active ? "text-white" : "text-white/50 hover:text-white"}
                `}
              >
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Desktop CTA */}
        {user ? (
          <div className="flex items-center gap-2">
            {/* Profile */}
            <Link
              href="/"
              className="flex items-center gap-3 rounded-full border border-white/10 bg-white/[0.04] px-3 py-2 transition hover:bg-white/[0.08]"
            >
              <div className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-white/10">
                {user.image ? (
                  <img
                    src={user.image}
                    alt={user.name ?? "Profile"}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="text-xs font-semibold text-white">
                    {user.name?.charAt(0).toUpperCase() ?? "U"}
                  </span>
                )}
              </div>

              <div className="hidden text-left sm:block">
                <p className="text-xs font-medium text-white">
                  {user.name ?? "User"}
                </p>

                <p className="text-[10px] uppercase tracking-[0.15em] text-white/40">
                  {user.role ?? "USER"}
                </p>
              </div>
              <div>
                {/* Logout */}
                <button
                  type="button"
                  onClick={async () => {
                    await signOut({ redirect: false });
                    window.location.href = "/";
                  }}
                  className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2.5 text-[10px] font-medium uppercase tracking-[0.15em] text-white/60 transition hover:border-red-500/30 hover:bg-red-500/10 hover:text-red-400"
                >
                  Logout
                </button>
              </div>
            </Link>
          </div>
        ) : (
          <Link
            href="/login"
            className="rounded-full bg-white px-5 py-2.5 text-xs font-medium uppercase tracking-[0.15em] text-black transition hover:bg-white/90"
          >
            Get Started
          </Link>
        )}
      </div>

      {/* Mobile Menu Button */}
      <button
        type="button"
        onClick={() => setMobileMenuOpen((current) => !current)}
        className="
            flex
            h-10
            w-10
            items-center
            justify-center
            rounded-md
            border
            border-white/10
            bg-white/[0.03]
            text-white
            transition
            hover:border-white/20
            hover:bg-white/[0.06]
            md:hidden
          "
        aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
        aria-expanded={mobileMenuOpen}
      >
        {mobileMenuOpen ? (
          <X className="h-5 w-5" />
        ) : (
          <Menu className="h-5 w-5" />
        )}
      </button>

      {/* Mobile Navigation */}
      <div
        className={`
          overflow-hidden
          border-t
          border-white/10
          bg-[#050505]
          transition-all
          duration-300
          md:hidden
          ${
            mobileMenuOpen
              ? "max-h-[500px] opacity-100"
              : "max-h-0 border-t-transparent opacity-0"
          }
        `}
      >
        <nav className="mx-auto max-w-7xl px-6 py-5">
          <div className="flex flex-col">
            {navigation.map((item) => {
              const active = isActive(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeMobileMenu}
                  className={`
                    border-b
                    border-white/10
                    py-4
                    text-xs
                    uppercase
                    tracking-[0.2em]
                    transition-colors
                    last:border-b-0
                    ${
                      active ? "text-red-400" : "text-white/50 hover:text-white"
                    }
                  `}
                >
                  <div className="flex items-center justify-between">
                    <span>{item.name}</span>

                    {active && (
                      <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                    )}
                  </div>
                </Link>
              );
            })}

            {/* Mobile CTA */}
            <Link href="/login" onClick={closeMobileMenu} className="mt-5">
              <Button
                className="
                  h-11
                  w-full
                  bg-white
                  text-black
                  text-xs
                  uppercase
                  tracking-[0.15em]
                  transition
                  hover:bg-red-500
                  hover:text-white
                "
              >
                Get Started
              </Button>
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
}
