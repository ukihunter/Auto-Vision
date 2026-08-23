"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { ArrowRight, Mail, MessageSquare, MapPin } from "lucide-react";

import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    // Connect this to your contact API later.
    setSubmitted(true);
  };

  return (
    <main className="min-h-screen bg-[#050505] text-white">
      {/* Background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-[-300px] h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-red-900/20 blur-[160px]" />

        <div className="absolute bottom-[-250px] right-[-200px] h-[500px] w-[500px] rounded-full bg-red-950/10 blur-[140px]" />
      </div>

      {/* Navbar */}
      <header className="relative z-20 border-b border-white/10">
        <Navbar />
      </header>

      {/* Hero */}
      <section className="relative mx-auto max-w-7xl px-6 pb-16 pt-20 lg:px-8">
        <div className="max-w-4xl">
          <div className="mb-5 flex items-center gap-3">
            <span className="h-px w-10 bg-red-500" />

            <span className="text-xs uppercase tracking-[0.3em] text-red-400">
              Get in touch
            </span>
          </div>

          <h1 className="text-5xl font-semibold tracking-[-0.04em] md:text-7xl">
            Let's talk.
            <br />
            <span className="text-white/35">We're listening.</span>
          </h1>

          <p className="mt-6 max-w-2xl text-sm leading-7 text-white/50 md:text-base">
            Have a question about Auto-Vision, a vehicle, an AI feature, or
            something else? Send us a message and we'll get back to you.
          </p>
        </div>
      </section>

      {/* Contact content */}
      <section className="relative mx-auto max-w-7xl px-6 pb-24 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
          {/* Contact information */}
          <div className="space-y-4">
            <div className="rounded-2xl border border-white/10 bg-white/[0.035] p-7 backdrop-blur-xl md:p-8">
              <p className="text-[10px] uppercase tracking-[0.25em] text-white/30">
                Contact Auto-Vision
              </p>

              <h2 className="mt-3 text-2xl font-medium tracking-tight">
                How can we help?
              </h2>

              <p className="mt-4 text-sm leading-7 text-white/40">
                Whether you're having trouble using the platform or simply
                want to learn more about Auto-Vision, we're happy to hear from
                you.
              </p>

              <div className="mt-8 space-y-4">
                <div className="flex items-center gap-4 rounded-xl border border-white/10 bg-black/30 p-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/[0.05]">
                    <Mail className="h-4 w-4 text-red-400" />
                  </div>

                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-white/30">
                      Email
                    </p>

                    <p className="mt-1 text-sm text-white/70">
                      support@auto-vision.com
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 rounded-xl border border-white/10 bg-black/30 p-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/[0.05]">
                    <MessageSquare className="h-4 w-4 text-red-400" />
                  </div>

                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-white/30">
                      Support
                    </p>

                    <p className="mt-1 text-sm text-white/70">
                      Platform & account assistance
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 rounded-xl border border-white/10 bg-black/30 p-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/[0.05]">
                    <MapPin className="h-4 w-4 text-red-400" />
                  </div>

                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-white/30">
                      Platform
                    </p>

                    <p className="mt-1 text-sm text-white/70">
                      Auto-Vision Automotive Intelligence
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick help */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.035] p-7 backdrop-blur-xl md:p-8">
              <p className="text-[10px] uppercase tracking-[0.25em] text-white/30">
                Before contacting us
              </p>

              <div className="mt-5 space-y-5">
                <div>
                  <h3 className="text-sm font-medium text-white/80">
                    Looking for a vehicle?
                  </h3>

                  <p className="mt-2 text-xs leading-6 text-white/40">
                    Explore the marketplace and use filters to find vehicles
                    matching your preferences.
                  </p>

                  <Link
                    href="/vehicles"
                    className="mt-3 inline-flex items-center text-xs text-red-400 transition hover:text-red-300"
                  >
                    Browse vehicles
                    <ArrowRight className="ml-2 h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="border-t border-white/10 pt-5">
                  <h3 className="text-sm font-medium text-white/80">
                    Question about your privacy?
                  </h3>

                  <p className="mt-2 text-xs leading-6 text-white/40">
                    Review how Auto-Vision handles information and AI-powered
                    features.
                  </p>

                  <Link
                    href="/privacy"
                    className="mt-3 inline-flex items-center text-xs text-red-400 transition hover:text-red-300"
                  >
                    Read privacy policy
                    <ArrowRight className="ml-2 h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Contact form */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.035] p-6 backdrop-blur-xl md:p-8 lg:p-10">
            {submitted ? (
              <div className="flex min-h-[500px] flex-col items-center justify-center text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full border border-red-500/30 bg-red-500/10">
                  <Mail className="h-5 w-5 text-red-400" />
                </div>

                <h2 className="mt-6 text-2xl font-medium">
                  Message received.
                </h2>

                <p className="mt-3 max-w-md text-sm leading-7 text-white/40">
                  Thank you for contacting Auto-Vision. Your message has been
                  submitted successfully.
                </p>

                <Button
                  onClick={() => setSubmitted(false)}
                  variant="outline"
                  className="mt-8 border-white/10 bg-transparent text-white hover:bg-white hover:text-black"
                >
                  Send another message
                </Button>
              </div>
            ) : (
              <>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.25em] text-white/30">
                    Send a message
                  </p>

                  <h2 className="mt-3 text-2xl font-medium tracking-tight md:text-3xl">
                    Tell us what's on your mind.
                  </h2>

                  <p className="mt-3 text-sm leading-7 text-white/40">
                    Fill out the form below and provide as much detail as
                    possible.
                  </p>
                </div>

                <form
                  onSubmit={handleSubmit}
                  className="mt-8 space-y-5"
                >
                  <div className="grid gap-5 md:grid-cols-2">
                    <div>
                      <label
                        htmlFor="name"
                        className="mb-2 block text-[10px] uppercase tracking-wider text-white/35"
                      >
                        Name
                      </label>

                      <Input
                        id="name"
                        name="name"
                        required
                        placeholder="Your name"
                        className="h-12 border-white/10 bg-black/40 text-white placeholder:text-white/25 focus-visible:ring-red-500"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="email"
                        className="mb-2 block text-[10px] uppercase tracking-wider text-white/35"
                      >
                        Email
                      </label>

                      <Input
                        id="email"
                        name="email"
                        type="email"
                        required
                        placeholder="you@example.com"
                        className="h-12 border-white/10 bg-black/40 text-white placeholder:text-white/25 focus-visible:ring-red-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="subject"
                      className="mb-2 block text-[10px] uppercase tracking-wider text-white/35"
                    >
                      Subject
                    </label>

                    <select
                      id="subject"
                      name="subject"
                      required
                      className="h-12 w-full rounded-md border border-white/10 bg-black/40 px-4 text-sm text-white outline-none focus:border-red-500"
                      defaultValue=""
                    >
                      <option value="" disabled className="bg-[#0b0b0b]">
                        Select a subject
                      </option>

                      <option value="general" className="bg-[#0b0b0b]">
                        General question
                      </option>

                      <option value="vehicle" className="bg-[#0b0b0b]">
                        Vehicle marketplace
                      </option>

                      <option value="ai" className="bg-[#0b0b0b]">
                        AI features
                      </option>

                      <option value="privacy" className="bg-[#0b0b0b]">
                        Privacy
                      </option>

                      <option value="account" className="bg-[#0b0b0b]">
                        Account
                      </option>

                      <option value="other" className="bg-[#0b0b0b]">
                        Other
                      </option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="message"
                      className="mb-2 block text-[10px] uppercase tracking-wider text-white/35"
                    >
                      Message
                    </label>

                    <textarea
                      id="message"
                      name="message"
                      required
                      rows={7}
                      placeholder="Tell us how we can help..."
                      className="w-full resize-none rounded-md border border-white/10 bg-black/40 px-4 py-3 text-sm text-white outline-none placeholder:text-white/25 focus:border-red-500"
                    />
                  </div>

                  <Button
                    type="submit"
                    className="h-12 w-full bg-white text-black transition hover:bg-red-500 hover:text-white"
                  >
                    Send Message
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>

                  <p className="text-center text-[10px] leading-5 text-white/25">
                    By submitting this form, you agree that Auto-Vision may
                    use the information you provide to respond to your
                    request.
                  </p>
                </form>
              </>
            )}
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}