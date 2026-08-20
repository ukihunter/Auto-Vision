import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-white/[0.07]">
      <div className="mx-auto flex max-w-[1600px] flex-col gap-8 px-6 py-10 md:flex-row md:items-center md:justify-between md:px-10 lg:px-16">
        {/* Brand */}
        <div>
          <Link
            href="/"
            className="text-sm font-semibold tracking-[0.25em] transition hover:text-white"
          >
            AUTO-VISION
          </Link>

          <p className="mt-2 text-xs text-white/25">
            Intelligent vehicle technology.
          </p>
        </div>

        {/* Links */}
        <nav className="flex gap-7 text-[9px] uppercase tracking-[0.2em] text-white/30">
          <Link href="/privacy" className="transition hover:text-white">
            Privacy
          </Link>

          <Link href="/terms" className="transition hover:text-white">
            Terms
          </Link>

          <Link href="/contact" className="transition hover:text-white">
            Contact
          </Link>
        </nav>

        {/* Copyright */}
        <p className="text-[9px] uppercase tracking-[0.2em] text-white/20">
          © {new Date().getFullYear()} Auto-Vision
        </p>
      </div>
    </footer>
  );
}
