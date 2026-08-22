"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { getSession, signIn } from "next-auth/react";
import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  User,
  Sparkles,
  Shell,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

type AuthMode = "login" | "register";

export function LoginPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [mode, setMode] = useState<AuthMode>("login");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    remember: false,
  });

  const updateField = (field: keyof typeof form, value: string | boolean) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    try {
      if (mode === "register") {
        const response = await fetch("/api/auth/register", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: form.name,
            email: form.email,
            password: form.password,
            confirmPassword: form.confirmPassword,
          }),
        });

        const data = await response.json();

        if (!response.ok) {
          alert(data.message ?? "Registration failed.");
          return;
        }

        // Automatically sign the new user in.
        const result = await signIn("credentials", {
          email: form.email,
          password: form.password,
          redirect: false,
        });

        if (result?.error) {
          alert(
            "Account created, but automatic sign-in failed. Please sign in manually.",
          );

          setMode("login");
          return;
        }

        // Get the authenticated user's session.
        const session = await getSession();

        if (session?.user?.role === "ADMIN") {
          window.location.href = "/admin";
        } else {
          window.location.href = "/";
        }

        return;
      }

      // Normal login
      const result = await signIn("credentials", {
        email: form.email,
        password: form.password,
        redirect: false,
      });

      if (result?.error) {
        alert("Invalid email or password.");
        return;
      }

      // Get the authenticated user's session.
      const session = await getSession();

      if (session?.user?.role === "ADMIN") {
        window.location.href = "/admin";
      } else {
        window.location.href = "/";
      }
    } catch (error) {
      console.error("Authentication error:", error);
      alert("Something went wrong. Please try again.");
    }
  };

  const switchMode = (newMode: AuthMode) => {
    setMode(newMode);

    setForm({
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      remember: false,
    });

    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#050505] text-white">
      {/* Background video */}
      <video
        autoPlay
        loop
        muted
        playsInline
        className="pointer-events-none fixed inset-0 z-0 h-full w-full object-cover opacity-20"
      >
        <source src="88481-606110665_medium.mp4" type="video/mp4" />
      </video>
      {/* Background atmosphere */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-[-300px] h-[650px] w-[900px] -translate-x-1/2 rounded-full bg-red-900/20 blur-[170px]" />

        <div className="absolute bottom-[-300px] left-[-200px] h-[500px] w-[500px] rounded-full bg-red-950/20 blur-[150px]" />

        <div className="absolute right-[-200px] top-1/2 h-[400px] w-[400px] rounded-full bg-red-950/10 blur-[150px]" />
      </div>

      {/* Navigation */}
      <header className="relative z-20 border-b border-white/10">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-8">
          <Link href="/" className="text-sm font-semibold tracking-[0.35em]">
            AUTO-VISION
          </Link>

          <Link
            href="/"
            className="text-xs uppercase tracking-[0.18em] text-white/40 transition hover:text-white"
          >
            Back to home
          </Link>
        </div>
      </header>

      {/* Authentication */}
      <section className="relative z-10 flex min-h-[calc(100vh-80px)] items-center justify-center px-6 py-12">
        <div className="grid w-full max-w-5xl overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025] shadow-2xl shadow-black/50 lg:grid-cols-2">
          {/* Left information panel */}
          <div className="relative hidden min-h-[650px] overflow-hidden border-r border-white/10 lg:flex">
            <div className="absolute inset-0 bg-gradient-to-br from-red-950/30 via-transparent to-transparent" />

            <div className="relative flex flex-col justify-between p-12">
              <div>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-red-500/20 bg-red-500/10">
                    <Shell className="h-4 w-4 text-white" />
                  </div>

                  <span className="text-xs uppercase tracking-[0.25em] text-red-400">
                    Vehicle Intelligence
                  </span>
                </div>

                <h1 className="mt-10 text-5xl font-semibold leading-[1.05] tracking-[-0.04em]">
                  Smarter decisions.
                  <br />
                  <span className="text-white/35">Better vehicles.</span>
                </h1>

                <p className="mt-7 max-w-md text-sm leading-7 text-white/45">
                  Access Auto-Vision to analyze vehicles, estimate market
                  values, inspect vehicle condition, and make better automotive
                  decisions.
                </p>
              </div>

              <div>
                <div className="grid grid-cols-3 gap-4">
                  <Feature value="AI" label="Vehicle analysis" />

                  <Feature value="24/7" label="Access" />

                  <Feature value="ML" label="Price prediction" />
                </div>

                <Separator className="my-8 bg-white/10" />

                <p className="text-xs leading-6 text-white/25">
                  Auto-Vision combines vehicle intelligence, market data and
                  machine learning to help you understand the real value of
                  vehicles.
                </p>
              </div>
            </div>
          </div>

          {/* Right authentication panel */}
          <div className="flex min-h-[650px] items-center justify-center p-6 sm:p-10 lg:p-12">
            <div className="w-full max-w-md">
              {/* Heading */}
              <div className="mb-8">
                <p className="text-xs uppercase tracking-[0.25em] text-red-400">
                  {mode === "login" ? "Welcome back" : "Create your account"}
                </p>

                <h2 className="mt-3 text-3xl font-semibold tracking-tight">
                  {mode === "login"
                    ? "Sign in to Auto-Vision."
                    : "Join Auto-Vision."}
                </h2>

                <p className="mt-3 text-sm leading-6 text-white/40">
                  {mode === "login"
                    ? "Continue your vehicle intelligence journey."
                    : "Create an account to access Auto-Vision intelligence."}
                </p>
              </div>

              {/* Mode switch */}
              <div className="mb-8 grid grid-cols-2 rounded-lg border border-white/10 bg-black/30 p-1">
                <button
                  type="button"
                  onClick={() => switchMode("login")}
                  className={`rounded-md py-2.5 text-xs font-medium uppercase tracking-[0.15em] transition ${
                    mode === "login"
                      ? "bg-white text-black"
                      : "text-white/40 hover:text-white"
                  }`}
                >
                  Sign in
                </button>

                <button
                  type="button"
                  onClick={() => switchMode("register")}
                  className={`rounded-md py-2.5 text-xs font-medium uppercase tracking-[0.15em] transition ${
                    mode === "register"
                      ? "bg-white text-black"
                      : "text-white/40 hover:text-white"
                  }`}
                >
                  Register
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Name */}
                {mode === "register" && (
                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-xs text-white/60">
                      Full name
                    </Label>

                    <div className="relative">
                      <User className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/25" />

                      <Input
                        id="name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        placeholder="Your name"
                        value={form.name}
                        onChange={(event) =>
                          updateField("name", event.target.value)
                        }
                        required
                        className="h-11 border-white/10 bg-white/[0.03] pl-10 text-white placeholder:text-white/25 focus-visible:border-red-500 focus-visible:ring-red-500/20"
                      />
                    </div>
                  </div>
                )}

                {/* Email */}
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-xs text-white/60">
                    Email address
                  </Label>

                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/25" />

                    <Input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      value={form.email}
                      onChange={(event) =>
                        updateField("email", event.target.value)
                      }
                      required
                      className="h-11 border-white/10 bg-white/[0.03] pl-10 text-white placeholder:text-white/25 focus-visible:border-red-500 focus-visible:ring-red-500/20"
                    />
                  </div>
                </div>

                {/* Password */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password" className="text-xs text-white/60">
                      Password
                    </Label>

                    {mode === "login" && (
                      <Link
                        href="/forgot-password"
                        className="text-xs text-white/35 transition hover:text-red-400"
                      >
                        Forgot password?
                      </Link>
                    )}
                  </div>

                  <div className="relative">
                    <LockKeyhole className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/25" />

                    <Input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete={
                        mode === "login" ? "current-password" : "new-password"
                      }
                      placeholder="Enter your password"
                      value={form.password}
                      onChange={(event) =>
                        updateField("password", event.target.value)
                      }
                      required
                      className="h-11 border-white/10 bg-white/[0.03] pl-10 pr-11 text-white placeholder:text-white/25 focus-visible:border-red-500 focus-visible:ring-red-500/20"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword((current) => !current)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-white/25 transition hover:text-white"
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Confirm password */}
                {mode === "register" && (
                  <div className="space-y-2">
                    <Label
                      htmlFor="confirmPassword"
                      className="text-xs text-white/60"
                    >
                      Confirm password
                    </Label>

                    <div className="relative">
                      <LockKeyhole className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/25" />

                      <Input
                        id="confirmPassword"
                        name="confirmPassword"
                        type={showConfirmPassword ? "text" : "password"}
                        autoComplete="new-password"
                        placeholder="Confirm your password"
                        value={form.confirmPassword}
                        onChange={(event) =>
                          updateField("confirmPassword", event.target.value)
                        }
                        required
                        className="h-11 border-white/10 bg-white/[0.03] pl-10 pr-11 text-white placeholder:text-white/25 focus-visible:border-red-500 focus-visible:ring-red-500/20"
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setShowConfirmPassword((current) => !current)
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-white/25 transition hover:text-white"
                        aria-label={
                          showConfirmPassword
                            ? "Hide password"
                            : "Show password"
                        }
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* Remember */}
                {mode === "login" && (
                  <label className="flex cursor-pointer items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={form.remember}
                      onChange={(event) =>
                        updateField("remember", event.target.checked)
                      }
                      className="h-4 w-4 rounded border-white/20 bg-transparent accent-red-500"
                    />

                    <span className="text-xs text-white/40">Remember me</span>
                  </label>
                )}
                {error && (
                  <div
                    role="alert"
                    className="rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-xs text-red-400"
                  >
                    {error}
                  </div>
                )}
                {/* Submit */}
                <Button
                  type="submit"
                  disabled={loading}
                  className="h-12 w-full gap-2 bg-white text-black transition hover:bg-red-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loading
                    ? "Please wait..."
                    : mode === "login"
                      ? "Sign in"
                      : "Create account"}

                  {!loading && <ArrowRight className="h-4 w-4" />}
                </Button>
              </form>

              {/* Divider */}
              <div className="my-7 flex items-center gap-4">
                <Separator className="flex-1 bg-white/10" />

                <span className="text-[10px] uppercase tracking-[0.2em] text-white/25">
                  or continue with
                </span>

                <Separator className="flex-1 bg-white/10" />
              </div>

              {/* Social login */}
              <div className="grid grid-cols-2 gap-3">
                <Button
                  type="button"
                  variant="outline"
                  disabled={loading}
                  onClick={async () => {
                    setError("");
                    setLoading(true);

                    try {
                      await signIn("google", {
                        callbackUrl: "/",
                      });
                    } catch (error) {
                      console.error("Google sign-in error:", error);
                      setError("Unable to sign in with Google.");
                      setLoading(false);
                    }
                  }}
                  className="h-11 border-white/10 bg-white/[0.02] text-xs text-white/70 hover:bg-white hover:text-black"
                >
                  Google
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  className="h-11 border-white/10 bg-white/[0.02] text-xs text-white/70 hover:bg-white hover:text-black"
                >
                  GitHub
                </Button>
              </div>

              {/* Footer */}
              <p className="mt-8 text-center text-xs leading-5 text-white/25">
                By continuing, you agree to Auto-Vision&apos;s{" "}
                <Link
                  href="/terms"
                  className="text-white/50 transition hover:text-red-400"
                >
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link
                  href="/privacy"
                  className="text-white/50 transition hover:text-red-400"
                >
                  Privacy Policy
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

function Feature({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <p className="text-xl font-semibold tracking-tight">{value}</p>

      <p className="mt-1 text-[10px] uppercase tracking-[0.15em] text-white/30">
        {label}
      </p>
    </div>
  );
}
