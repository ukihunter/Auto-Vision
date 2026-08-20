"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useState } from "react";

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
        <Link href="/login" className="hidden md:block">
          <Button
            variant="outline"
            className="
              border-white/20
              bg-transparent
              text-xs
              uppercase
              tracking-[0.15em]
              text-white
              transition
              hover:border-red-500
              hover:bg-red-500
              hover:text-white
            "
          >
            Get Started
          </Button>
        </Link>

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
      </div>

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
