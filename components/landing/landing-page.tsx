"use client";

import {
  ArrowDown,
  ArrowRight,
  Menu,
  Play,
  Plus,
} from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { signOut, useSession } from "next-auth/react";

import { Footer } from "../layout/footer";
import SmoothScroll from "../layout/smooth-scroll";
import { initLandingAnimations } from "@/lib/animations/landing";

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);

  const mainRef = useRef<HTMLElement>(null);

  const { data: session } = useSession();

  const user = session?.user;

  useLayoutEffect(() => {
    if (!mainRef.current) return;

    const cleanup = initLandingAnimations(mainRef.current);

    return cleanup;
  }, []);

  return (
    <SmoothScroll>
      <main
        ref={mainRef}
        className="min-h-screen overflow-hidden bg-[#050505] text-white"
      >
        {/* ================================================================
            BACKGROUND ATMOSPHERE
        ================================================================ */}

        <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
          <div
            className="absolute left-1/2 top-[12%] h-[700px] w-[900px] -translate-x-1/2 rounded-full bg-[#7f1025]/20 blur-[160px]"
          />

          <div
            className="absolute bottom-[-20%] left-[-10%] h-[500px] w-[600px] rounded-full bg-[#3b0711]/30 blur-[150px]"
          />

          <div
            data-atmosphere
            className="absolute right-[-10%] top-[45%] h-[600px] w-[600px] rounded-full bg-[#7f1025]/10 blur-[180px]"
          />
        </div>

        {/* ================================================================
            NAVIGATION
        ================================================================ */}

        <header
          data-header
          className="absolute left-0 right-0 top-0 z-50"
        >
          <div className="mx-auto flex h-24 max-w-[1600px] items-center justify-between px-6 md:px-10 lg:px-16">
            {/* Logo */}

            <Link
              href="/"
              className="group flex items-center gap-3"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/[0.03] transition duration-500 group-hover:border-white/40">
                <span className="text-sm font-black tracking-tighter">
                  AV
                </span>
              </div>

              <span className="text-sm font-semibold tracking-[0.28em]">
                AUTO-VISION
              </span>
            </Link>

            {/* Desktop Navigation */}

            <nav className="hidden items-center gap-10 md:flex">
              <Link
                href="/vehicles"
                className="text-xs uppercase tracking-[0.18em] text-white/55 transition hover:text-white"
              >
                Vehicles
              </Link>

              <Link
                href="/prediction"
                className="text-xs uppercase tracking-[0.18em] text-white/55 transition hover:text-white"
              >
                Prediction
              </Link>

              <Link
                href="/inspection"
                className="text-xs uppercase tracking-[0.18em] text-white/55 transition hover:text-white"
              >
                Inspection
              </Link>

              <Link
                href="/ai-assistant"
                className="text-xs uppercase tracking-[0.18em] text-white/55 transition hover:text-white"
              >
                AI Assistant
              </Link>
            </nav>

            {/* Right controls */}

            <div className="hidden items-center gap-3 md:flex">
              {user ? (
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-3 rounded-full border border-white/10 bg-white/[0.04] px-3 py-2">
                    <Link
                      href="/"
                      className="flex items-center gap-3"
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
                    </Link>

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

            {/* Mobile menu */}

            <button
              type="button"
              onClick={() => setMenuOpen((value) => !value)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 md:hidden"
            >
              <Menu size={18} />
            </button>
          </div>

          {menuOpen && (
            <div className="border-y border-white/10 bg-[#080808]/95 px-6 py-6 backdrop-blur-xl md:hidden">
              <nav className="flex flex-col gap-5">
                <Link
                  href="/vehicles"
                  className="text-sm text-white/70"
                  onClick={() => setMenuOpen(false)}
                >
                  Vehicles
                </Link>

                <Link
                  href="/prediction"
                  className="text-sm text-white/70"
                  onClick={() => setMenuOpen(false)}
                >
                  Prediction
                </Link>

                <Link
                  href="/inspection"
                  className="text-sm text-white/70"
                  onClick={() => setMenuOpen(false)}
                >
                  Inspection
                </Link>

                <Link
                  href="/ai-assistant"
                  className="text-sm text-white/70"
                  onClick={() => setMenuOpen(false)}
                >
                  AI Assistant
                </Link>
              </nav>
            </div>
          )}
        </header>

        {/* ================================================================
            HERO
        ================================================================ */}

        <section
          data-hero
          className="relative min-h-screen overflow-hidden"
        >
          {/* Huge title */}

          <div className="pointer-events-none absolute inset-x-0 top-[19%] z-0 flex justify-center overflow-visible">
            <h1
              data-hero-title
              className="select-none whitespace-nowrap text-[19vw] font-normal leading-none tracking-[-0.09em] text-[#FF6818] sm:text-[12vw]"
              style={{
                fontFamily: "BlackDestroyPersonal",
              }}
            >
              AUTO-VISION
            </h1>
          </div>

          {/* Hero content */}

          <div className="relative z-10 mx-auto flex min-h-screen max-w-[1600px] flex-col justify-center px-6 pt-20 md:px-10 lg:px-16">
            <div className="grid items-center lg:grid-cols-[0.7fr_1.8fr_0.7fr]">
              {/* Left information */}

              <div
                data-hero-info
                className="hidden lg:block"
              >
                <div className="max-w-[220px]">
                  <p className="mb-4 text-[10px] uppercase tracking-[0.3em] text-white/35">
                    AI Vehicle Intelligence
                  </p>

                  <p className="text-sm leading-6 text-white/50">
                    Understand the market value, condition and potential of
                    every vehicle with intelligent automotive technology.
                  </p>
                </div>
              </div>

              {/* Car */}

              <div
                data-hero-car-wrap
                className="relative flex items-center justify-center"
              >
                {/* Glow */}

                <div
                  data-hero-glow
                  className="absolute h-[350px] w-[500px] rounded-full bg-[#b51d3d]/30 blur-[100px] md:h-[450px] md:w-[650px]"
                />

                {/* Car image */}

                <img
                  data-hero-car
                  src="/hero-car.png"
                  alt="Premium vehicle"
                  className="relative z-10 w-[95%] max-w-[900px] object-contain drop-shadow-[0_35px_70px_rgba(130,10,35,0.45)]"
                />
              </div>

              {/* Statistics */}

              <div
                data-hero-stats
                className="mt-10 flex flex-col items-center gap-8 lg:mt-0 lg:items-end"
              >
                <div className="text-center lg:text-right">
                  <p className="mb-2 text-[9px] uppercase tracking-[0.3em] text-white/35">
                    Market intelligence
                  </p>

                  <p className="text-2xl font-medium tracking-tight md:text-3xl">
                    94%
                  </p>

                  <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-white/35">
                    AI confidence
                  </p>
                </div>

                <div className="h-px w-16 bg-white/10" />

                <div className="text-center lg:text-right">
                  <p className="mb-2 text-[9px] uppercase tracking-[0.3em] text-white/35">
                    Condition
                  </p>

                  <p className="text-2xl font-medium tracking-tight md:text-3xl">
                    87
                  </p>

                  <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-white/35">
                    Out of 100
                  </p>
                </div>

                <div className="h-px w-16 bg-white/10" />

                <div className="text-center lg:text-right">
                  <p className="mb-2 text-[9px] uppercase tracking-[0.3em] text-white/35">
                    Estimated value
                  </p>

                  <p className="text-2xl font-medium tracking-tight md:text-3xl">
                    Rs. 12.4M
                  </p>

                  <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-white/35">
                    Market price
                  </p>
                </div>
              </div>
            </div>

            {/* Hero bottom */}

            <div
  data-hero-bottom
  className="absolute bottom-8 left-6 right-6 flex items-end justify-between md:left-10 md:right-10 lg:left-16 lg:right-16"
>
              <div className="hidden items-center gap-3 md:flex">
                <div className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15">
                  <Play
                    size={13}
                    fill="currentColor"
                  />
                </div>

                <span className="text-[9px] uppercase tracking-[0.25em] text-white/40">
                  Explore intelligence
                </span>
              </div>

              <div className="flex items-center gap-3 text-white/35">
                <span className="text-[9px] uppercase tracking-[0.3em]">
                  Scroll to discover
                </span>

                <ArrowDown size={14} />
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================
            INTELLIGENCE
        ================================================================ */}

        <section
          data-intelligence
          className="relative border-t border-white/[0.07] py-32 md:py-44"
        >
          <div className="mx-auto max-w-[1400px] px-6 md:px-10 lg:px-16">
            <div className="grid gap-16 lg:grid-cols-[1fr_1fr]">
              <div>
                <p
                  data-reveal
                  className="mb-7 text-[10px] uppercase tracking-[0.35em] text-[#d72b4d]"
                >
                  01 — Intelligence
                </p>

                <h2
                  data-intelligence-title
                  className="max-w-3xl text-5xl font-semibold leading-[0.95] tracking-[-0.05em] md:text-7xl"
                >
                  One vehicle.
                  <br />
                  <span className="text-white/30">
                    Complete intelligence.
                  </span>
                </h2>
              </div>

              <div className="flex items-end">
                <p
                  data-intelligence-copy
                  className="max-w-xl text-base leading-7 text-white/45 md:text-lg"
                >
                  Auto-Vision combines vehicle data, machine learning,
                  conversational AI and computer vision to help you make
                  smarter vehicle decisions.
                </p>
              </div>
            </div>

            {/* Intelligence cards */}

            <div
              data-intelligence-cards
              className="mt-24 grid gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 md:grid-cols-2 lg:grid-cols-4"
            >
              <IntelligenceCard
                number="01"
                title="PRICE"
                description="Predict real-world market value using intelligent pricing models."
              />

              <IntelligenceCard
                number="02"
                title="CONDITION"
                description="Identify visible vehicle damage using computer vision."
              />

              <IntelligenceCard
                number="03"
                title="MARKET"
                description="Understand demand, trends and vehicle popularity."
              />

              <IntelligenceCard
                number="04"
                title="AI"
                description="Ask questions and discover vehicles through conversation."
              />
            </div>
          </div>
        </section>

        {/* ================================================================
            PREDICTION
        ================================================================ */}

        <section
          id="prediction"
          data-prediction
          className="relative overflow-hidden border-t border-white/[0.07] py-32 md:py-44"
        >
          <div
            data-prediction-glow
            className="absolute right-[-15%] top-[20%] h-[600px] w-[600px] rounded-full bg-[#8d102d]/20 blur-[160px]"
          />

          <div className="relative mx-auto max-w-[1400px] px-6 md:px-10 lg:px-16">
            <div className="mb-20">
              <p
                data-reveal
                className="mb-7 text-[10px] uppercase tracking-[0.35em] text-[#d72b4d]"
              >
                02 — Prediction
              </p>

              <h2
                data-prediction-title
                className="max-w-4xl text-5xl font-semibold leading-[0.95] tracking-[-0.05em] md:text-8xl"
              >
                Know what
                <br />
                <span className="text-white/30">
                  it&apos;s really worth.
                </span>
              </h2>
            </div>

            <div className="grid gap-6 lg:grid-cols-[1.4fr_0.6fr]">
              {/* Main prediction */}

              <div
                data-prediction-card
                className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#0a0a0a] p-8 md:p-12"
              >
                <div className="absolute right-0 top-0 h-64 w-64 rounded-full bg-[#9e1534]/15 blur-[100px]" />

                <div className="relative">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-white/35">
                        Toyota Prius
                      </p>

                      <p className="mt-1 text-sm text-white/60">
                        2022 · Hybrid · Automatic
                      </p>
                    </div>

                    <div className="rounded-full border border-[#c92749]/30 bg-[#8c102d]/10 px-4 py-2">
                      <span className="text-[9px] uppercase tracking-[0.2em] text-[#e75a76]">
                        AI analyzed
                      </span>
                    </div>
                  </div>

                  <div className="mt-20">
                    <p className="text-[10px] uppercase tracking-[0.3em] text-white/30">
                      Estimated market value
                    </p>

                    <p className="mt-4 text-6xl font-medium tracking-[-0.06em] md:text-8xl">
                      Rs. 12.4M
                    </p>

                    <div className="mt-8 flex flex-wrap gap-3">
                      <span className="rounded-full border border-white/10 px-4 py-2 text-xs text-white/45">
                        Rs. 11.8M low
                      </span>

                      <span className="rounded-full border border-white/10 px-4 py-2 text-xs text-white/45">
                        Rs. 13.1M high
                      </span>
                    </div>
                  </div>

                  {/* Chart */}

                  <div
                    data-chart
                    className="mt-16 h-40"
                  >
                    <div className="flex h-full items-end gap-2">
                      {[
                        25,
                        35,
                        31,
                        48,
                        43,
                        59,
                        54,
                        68,
                        62,
                        77,
                        70,
                        91,
                      ].map((height, index) => (
                        <div
                          key={index}
                          data-chart-bar
                          className="relative flex-1"
                          style={{
                            height: `${height}%`,
                          }}
                        >
                          <div
                            className={`absolute bottom-0 left-0 right-0 rounded-t-sm ${
                              index === 11
                                ? "bg-[#d42b4e]"
                                : "bg-white/[0.08]"
                            }`}
                            style={{
                              height: "100%",
                            }}
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 flex justify-between text-[9px] uppercase tracking-[0.2em] text-white/25">
                    <span>2021</span>
                    <span>2022</span>
                    <span>2023</span>
                    <span>2024</span>
                    <span>2025</span>
                  </div>
                </div>
              </div>

              {/* Right side */}

              <div className="flex flex-col gap-6">
                {/* Confidence */}

                <div
                  data-confidence
                  className="flex-1 rounded-3xl border border-white/10 bg-[#0a0a0a] p-8 md:p-10"
                >
                  <p className="text-[10px] uppercase tracking-[0.3em] text-white/30">
                    Prediction confidence
                  </p>

                  <div className="mt-12">
                    <p className="text-7xl font-medium tracking-[-0.06em]">
                      91
                      <span className="text-[#d42b4e]">
                        %
                      </span>
                    </p>

                    <div className="mt-7 h-1 overflow-hidden rounded-full bg-white/10">
                      <div
                        data-confidence-bar
                        className="h-full bg-[#d42b4e]"
                        style={{
                          width: "91%",
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Factors */}

                <div
                  data-factors
                  className="rounded-3xl border border-white/10 bg-[#0a0a0a] p-8 md:p-10"
                >
                  <p className="text-[10px] uppercase tracking-[0.3em] text-white/30">
                    Key factors
                  </p>

                  <div className="mt-7 space-y-5">
                    <Factor
                      name="Vehicle age"
                      value="+12%"
                    />

                    <Factor
                      name="Mileage"
                      value="-5%"
                    />

                    <Factor
                      name="Brand demand"
                      value="+8%"
                    />

                    <Factor
                      name="Condition"
                      value="+6%"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================
            INSPECTION
        ================================================================ */}

        <section
          id="inspection"
          data-inspection
          className="relative border-t border-white/[0.07] py-32 md:py-44"
        >
          <div className="mx-auto max-w-[1400px] px-6 md:px-10 lg:px-16">
            <div className="grid items-center gap-20 lg:grid-cols-[0.8fr_1.2fr]">
              <div>
                <p
                  data-reveal
                  className="mb-7 text-[10px] uppercase tracking-[0.35em] text-[#d72b4d]"
                >
                  03 — Computer Vision
                </p>

                <h2
                  data-inspection-title
                  className="text-5xl font-semibold leading-[0.95] tracking-[-0.05em] md:text-7xl"
                >
                  See what
                  <br />
                  <span className="text-white/30">
                    others miss.
                  </span>
                </h2>

                <p
                  data-inspection-copy
                  className="mt-8 max-w-md text-base leading-7 text-white/40"
                >
                  Upload up to five vehicle photos. Auto-Vision analyzes
                  visible exterior damage including dents, scratches, cracks
                  and paint damage.
                </p>

                <Link href="/inspection">
                  <button
                    type="button"
                    className="mt-10 flex items-center gap-3 rounded-full border border-white/20 px-6 py-3 text-xs uppercase tracking-[0.18em] transition hover:border-white/50"
                  >
                    Inspect a vehicle
                    <ArrowRight size={14} />
                  </button>
                </Link>
              </div>

              {/* Inspection visual */}

              <div
                data-inspection-visual
                className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#090909]"
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(150,15,45,0.2),transparent_55%)]" />

                  {/* Vehicle */}

                  <div className="absolute left-[15%] right-[15%] top-[25%] h-[38%] rounded-[50%] bg-gradient-to-r from-[#25060d] via-[#b51c3e] to-[#25060d] opacity-80 blur-sm" />

                  <img
                    src="/hero-car.png"
                    alt="Vehicle inspection"
                    className="absolute left-1/2 top-1/2 z-10 w-[75%] -translate-x-1/2 -translate-y-1/2 object-contain opacity-90"
                  />

                  <div className="absolute left-[20%] right-[20%] top-[20%] h-[45%] rounded-[45%] border border-[#c62949]/20" />

                  {/* Detection boxes */}

                  <DetectionBox
                    className="left-[23%] top-[34%]"
                    label="FRONT BUMPER"
                    issue="MINOR SCRATCH"
                  />

                  <DetectionBox
                    className="right-[25%] top-[42%]"
                    label="DRIVER DOOR"
                    issue="SMALL DENT"
                  />

                  {/* Status */}

                  <div className="absolute left-5 top-5 flex items-center gap-2 rounded-full border border-white/10 bg-black/50 px-3 py-2 backdrop-blur-md">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#d42b4e]" />

                    <span className="text-[8px] uppercase tracking-[0.2em] text-white/50">
                      AI Vision Analysis
                    </span>
                  </div>

                  {/* Score */}

                  <div className="absolute bottom-5 right-5 rounded-xl border border-white/10 bg-black/60 px-5 py-4 backdrop-blur-md">
                    <p className="text-[8px] uppercase tracking-[0.2em] text-white/30">
                      Condition
                    </p>

                    <p className="mt-1 text-3xl font-medium">
                      87/100
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================
            AI ASSISTANT
        ================================================================ */}

        <section
          id="ai"
          data-ai
          className="relative border-t border-white/[0.07] py-32 md:py-44"
        >
          <div className="mx-auto max-w-[1400px] px-6 md:px-10 lg:px-16">
            <div className="mb-20">
              <p
                data-reveal
                className="mb-7 text-[10px] uppercase tracking-[0.35em] text-[#d72b4d]"
              >
                04 — AI Assistant
              </p>

              <h2
                data-ai-title
                className="max-w-4xl text-5xl font-semibold leading-[0.95] tracking-[-0.05em] md:text-8xl"
              >
                Ask your
                <br />
                <span className="text-white/30">
                  car expert.
                </span>
              </h2>
            </div>

            <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
              {/* Chat */}

              <div
                data-chat
                className="rounded-3xl border border-white/10 bg-[#090909] p-6 md:p-10"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-6">
                  <div>
                    <p className="text-sm font-medium">
                      Auto-Vision AI
                    </p>

                    <p className="mt-1 text-xs text-white/30">
                      Vehicle intelligence assistant
                    </p>
                  </div>

                  <div className="flex items-center gap-2 text-[9px] uppercase tracking-[0.2em] text-white/30">
                    <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                    Online
                  </div>
                </div>

                <div className="space-y-7 py-10">
                  <div className="ml-auto max-w-[80%] rounded-2xl rounded-br-sm bg-white/[0.07] p-4">
                    <p className="text-sm leading-6 text-white/70">
                      Find me a reliable hybrid under Rs. 15 million.
                    </p>
                  </div>

                  <div className="max-w-[90%]">
                    <p className="mb-4 text-[9px] uppercase tracking-[0.2em] text-[#d42b4e]">
                      Auto-Vision AI
                    </p>

                    <p className="text-sm leading-6 text-white/55">
                      I found six vehicles matching your requirements. These
                      are the strongest matches based on price, condition and
                      market value.
                    </p>

                    <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.025] p-4">
                      <div className="flex items-center gap-4">
                        <div className="h-16 w-24 rounded-xl bg-gradient-to-br from-[#370914] to-[#a31b3c]" />

                        <div className="flex-1">
                          <p className="text-sm">
                            Toyota Prius
                          </p>

                          <p className="mt-1 text-xs text-white/30">
                            2022 · Hybrid · 45,000 km
                          </p>
                        </div>

                        <div className="text-right">
                          <p className="text-sm">
                            Rs. 12.4M
                          </p>

                          <p className="mt-1 text-[9px] text-[#d42b4e]">
                            94% MATCH
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-full border border-white/10 bg-white/[0.025] px-5 py-3">
                  <input
                    placeholder="Ask about vehicles..."
                    className="flex-1 bg-transparent text-sm text-white outline-none placeholder:text-white/20"
                  />

                  <button
                    type="button"
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-black"
                  >
                    <ArrowRight size={14} />
                  </button>
                </div>
              </div>

              {/* Capabilities */}

              <div
                data-feature-grid
                className="grid gap-6 sm:grid-cols-2"
              >
                <FeatureTile
                  number="01"
                  title="SEARCH"
                  description="Find vehicles using natural language."
                />

                <FeatureTile
                  number="02"
                  title="COMPARE"
                  description="Compare vehicles and understand the differences."
                />

                <FeatureTile
                  number="03"
                  title="RECOMMEND"
                  description="Get personalized vehicle recommendations."
                />

                <FeatureTile
                  number="04"
                  title="UNDERSTAND"
                  description="Ask questions about price, condition and market value."
                />
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================
            VEHICLES
        ================================================================ */}

        <section
          id="vehicles"
          data-vehicles
          className="border-t border-white/[0.07] py-32 md:py-44"
        >
          <div className="mx-auto max-w-[1400px] px-6 md:px-10 lg:px-16">
            <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
              <div>
                <p
                  data-reveal
                  className="mb-7 text-[10px] uppercase tracking-[0.35em] text-[#d72b4d]"
                >
                  05 — Vehicles
                </p>

                <h2
                  data-vehicles-title
                  className="text-5xl font-semibold tracking-[-0.05em] md:text-7xl"
                >
                  Explore the
                  <br />
                  <span className="text-white/30">
                    intelligent market.
                  </span>
                </h2>
              </div>

              <Link
                href="/vehicles"
                className="flex items-center gap-3 self-start rounded-full border border-white/15 px-6 py-3 text-xs uppercase tracking-[0.18em] text-white/60 transition hover:border-white/40 hover:text-white md:self-auto"
              >
                View all vehicles
                <ArrowRight size={14} />
              </Link>
            </div>

            <div
              data-vehicle-grid
              className="mt-20 grid gap-5 md:grid-cols-2 lg:grid-cols-3"
            >
              <VehicleCard
                brand="Toyota"
                model="Prius"
                year="2022"
                price="Rs. 12.4M"
                score="94"
                featured
              />

              <VehicleCard
                brand="Honda"
                model="Vezel"
                year="2021"
                price="Rs. 13.2M"
                score="91"
              />

              <VehicleCard
                brand="BMW"
                model="320i"
                year="2020"
                price="Rs. 18.5M"
                score="88"
              />
            </div>
          </div>
        </section>

        {/* ================================================================
            FINAL CTA
        ================================================================ */}

        <section
          data-final
          className="relative overflow-hidden border-t border-white/[0.07] py-40 md:py-56"
        >
          <div
            data-final-glow
            className="absolute left-1/2 top-1/2 h-[500px] w-[800px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#8f102d]/20 blur-[160px]"
          />

          <div className="relative mx-auto max-w-[1100px] px-6 text-center">
            <p
              data-reveal
              className="mb-8 text-[10px] uppercase tracking-[0.35em] text-[#d42b4e]"
            >
              The future of vehicle intelligence
            </p>

            <h2
              data-final-title
              className="text-6xl font-semibold leading-[0.9] tracking-[-0.06em] md:text-9xl"
            >
              Make smarter
              <br />
              <span className="text-white/30">
                vehicle decisions.
              </span>
            </h2>

            <p
              data-final-copy
              className="mx-auto mt-10 max-w-xl text-base leading-7 text-white/40"
            >
              Discover the vehicle. Understand the data. Analyze the
              condition. Predict the value. Make the right decision.
            </p>

            <div
              data-final-buttons
              className="mt-10 flex flex-col justify-center gap-3 sm:flex-row"
            >
              <Link
                href="/vehicles"
                className="rounded-full bg-white px-8 py-4 text-xs font-medium uppercase tracking-[0.18em] text-black transition hover:bg-white/90"
              >
                Explore Vehicles
              </Link>

              <Link
                href="/prediction"
                className="rounded-full border border-white/20 px-8 py-4 text-xs uppercase tracking-[0.18em] text-white/70 transition hover:border-white/50 hover:text-white"
              >
                Try AI Prediction
              </Link>
            </div>
          </div>
        </section>

        <Footer />
      </main>
    </SmoothScroll>
  );
}

/* ==========================================================================
   INTELLIGENCE CARD
============================================================================= */

function IntelligenceCard({
  number,
  title,
  description,
}: {
  number: string;
  title: string;
  description: string;
}) {
  return (
    <div className="group bg-[#080808] p-7 transition hover:bg-[#0d0d0d] md:p-9">
      <div className="flex items-start justify-between">
        <span className="text-[9px] tracking-[0.2em] text-white/25">
          {number}
        </span>

        <Plus
          size={14}
          className="text-white/20 transition group-hover:rotate-90 group-hover:text-[#d42b4e]"
        />
      </div>

      <div className="mt-20">
        <p className="text-sm font-medium tracking-[0.15em]">
          {title}
        </p>

        <p className="mt-4 text-xs leading-6 text-white/35">
          {description}
        </p>
      </div>
    </div>
  );
}

/* ==========================================================================
   FACTOR
============================================================================= */

function Factor({
  name,
  value,
}: {
  name: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between border-b border-white/[0.07] pb-4">
      <span className="text-xs text-white/40">
        {name}
      </span>

      <span className="text-xs text-white/70">
        {value}
      </span>
    </div>
  );
}

/* ==========================================================================
   DETECTION BOX
============================================================================= */

function DetectionBox({
  className,
  label,
  issue,
}: {
  className: string;
  label: string;
  issue: string;
}) {
  return (
    <div
      data-detection-box
      className={`absolute ${className}`}
    >
      <div className="relative h-16 w-24 border border-[#e33b5b]">
        <div className="absolute -top-5 left-0 whitespace-nowrap">
          <p className="text-[7px] tracking-[0.18em] text-[#e33b5b]">
            {label}
          </p>
        </div>

        <div className="absolute -bottom-5 left-0 whitespace-nowrap">
          <p className="text-[7px] tracking-[0.18em] text-white/50">
            {issue}
          </p>
        </div>

        <span className="absolute -left-1 -top-1 h-2 w-2 border-l border-t border-[#e33b5b]" />
        <span className="absolute -right-1 -top-1 h-2 w-2 border-r border-t border-[#e33b5b]" />
        <span className="absolute -bottom-1 -left-1 h-2 w-2 border-b border-l border-[#e33b5b]" />
        <span className="absolute -bottom-1 -right-1 h-2 w-2 border-b border-r border-[#e33b5b]" />
      </div>
    </div>
  );
}

/* ==========================================================================
   FEATURE TILE
============================================================================= */

function FeatureTile({
  number,
  title,
  description,
}: {
  number: string;
  title: string;
  description: string;
}) {
  return (
    <div className="group rounded-3xl border border-white/10 bg-[#090909] p-7 transition hover:border-[#9c1836]/50">
      <span className="text-[9px] tracking-[0.2em] text-[#d42b4e]">
        {number}
      </span>

      <h3 className="mt-16 text-sm font-medium tracking-[0.18em]">
        {title}
      </h3>

      <p className="mt-4 text-xs leading-6 text-white/35">
        {description}
      </p>
    </div>
  );
}

/* ==========================================================================
   VEHICLE CARD
============================================================================= */

function VehicleCard({
  brand,
  model,
  year,
  price,
  score,
  featured = false,
}: {
  brand: string;
  model: string;
  year: string;
  price: string;
  score: string;
  featured?: boolean;
}) {
  return (
    <div
      data-vehicle-card
      className="group overflow-hidden rounded-3xl border border-white/10 bg-[#090909] transition duration-500 hover:-translate-y-1 hover:border-[#a51a3b]/50"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-[#0d0d0d]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(150,15,45,0.2),transparent_65%)]" />

        <div className="absolute left-[15%] right-[15%] top-[35%] h-[25%] rounded-[50%] bg-gradient-to-r from-[#25060d] via-[#a51b3a] to-[#25060d] opacity-80 blur-sm transition duration-700 group-hover:scale-110" />

        <div className="absolute left-5 top-5">
          {featured && (
            <span className="rounded-full border border-[#d42b4e]/30 bg-[#7c0d29]/30 px-3 py-1.5 text-[8px] uppercase tracking-[0.2em] text-[#e56a83] backdrop-blur-md">
              Featured
            </span>
          )}
        </div>

        <div className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-black/30 text-white/50 backdrop-blur-md">
          +
        </div>
      </div>

      <div className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[9px] uppercase tracking-[0.2em] text-white/30">
              {brand}
            </p>

            <h3 className="mt-1 text-xl tracking-tight">
              {model}
            </h3>
          </div>

          <div className="text-right">
            <p className="text-[9px] uppercase tracking-[0.15em] text-white/25">
              AI match
            </p>

            <p className="mt-1 text-sm text-[#d42b4e]">
              {score}%
            </p>
          </div>
        </div>

        <div className="mt-7 flex items-center justify-between border-t border-white/[0.07] pt-5">
          <div>
            <p className="text-[9px] uppercase tracking-[0.15em] text-white/25">
              Year
            </p>

            <p className="mt-1 text-xs text-white/60">
              {year}
            </p>
          </div>

          <div className="text-right">
            <p className="text-[9px] uppercase tracking-[0.15em] text-white/25">
              Market value
            </p>

            <p className="mt-1 text-sm">
              {price}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}