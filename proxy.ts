import { NextResponse } from "next/server";
import { auth } from "@/auth";

export default auth((req) => {
  if (req.nextUrl.pathname.startsWith("/admin")) {
    // Not logged in
    if (!req.auth?.user) {
      return NextResponse.redirect(new URL("/login", req.url));
    }

    // Logged in but not an admin
    if (req.auth.user.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/", req.url));
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/admin/:path*"],
};
