"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  Bell,
  Bot,
  Check,
  ChevronDown,
  Database,
  Download,
  KeyRound,
  Lock,
  Mail,
  Menu,
  RotateCcw,
  Save,
  Server,
  Settings as SettingsIcon,
  Shield,
  ShieldAlert,
  Sparkles,
  Trash2,
  UserCheck,
  Users,
  Wrench,
} from "lucide-react";

import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/* ============================================================
   TYPES
============================================================ */

type SettingsState = {
  platformName: string;
  timezone: string;
  dateFormat: string;

  aiAssistance: boolean;
  humanReview: boolean;
  unsafeRequestBlocking: boolean;
  predictionThreshold: number;

  autoInspection: boolean;
  inspectorApproval: boolean;
  minimumImageQuality: number;

  emailNotifications: boolean;
  inspectionAlerts: boolean;
  lowConfidenceAlerts: boolean;
  safetyAlerts: boolean;

  twoFactorAuth: boolean;
  loginProtection: boolean;
  sessionTimeout: number;

  allowRegistration: boolean;
  requireApproval: boolean;
  defaultUserRole: "User" | "Inspector";

  maintenanceMode: boolean;
};

/* ============================================================
   INITIAL SETTINGS
============================================================ */

const initialSettings: SettingsState = {
  platformName: "AUTO-VISION",
  timezone: "Asia/Colombo",
  dateFormat: "DD/MM/YYYY",

  aiAssistance: true,
  humanReview: true,
  unsafeRequestBlocking: true,
  predictionThreshold: 85,

  autoInspection: true,
  inspectorApproval: true,
  minimumImageQuality: 70,

  emailNotifications: true,
  inspectionAlerts: true,
  lowConfidenceAlerts: true,
  safetyAlerts: true,

  twoFactorAuth: false,
  loginProtection: true,
  sessionTimeout: 30,

  allowRegistration: true,
  requireApproval: true,
  defaultUserRole: "User",

  maintenanceMode: false,
};

/* ============================================================
   SECTION
============================================================ */

function SettingsSection({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.025]">
      <div className="border-b border-white/[0.08] px-5 py-5 sm:px-6">
        <div className="flex items-start gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-red-500/20 bg-red-500/10">
            <Icon className="h-4 w-4 text-red-400" />
          </div>

          <div>
            <h2 className="text-sm font-semibold text-white">{title}</h2>
            <p className="mt-1 text-xs leading-5 text-white/30">
              {description}
            </p>
          </div>
        </div>
      </div>

      <div className="divide-y divide-white/[0.06]">{children}</div>
    </section>
  );
}

/* ============================================================
   SETTING ROW
============================================================ */

function SettingRow({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
      <div className="min-w-0">
        <p className="text-sm font-medium text-white/80">{title}</p>

        {description && (
          <p className="mt-1 max-w-xl text-xs leading-5 text-white/30">
            {description}
          </p>
        )}
      </div>

      <div className="shrink-0">{children}</div>
    </div>
  );
}

/* ============================================================
   TOGGLE
============================================================ */

function Toggle({
  enabled,
  onChange,
  label,
}: {
  enabled: boolean;
  onChange: (value: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      aria-label={label}
      onClick={() => onChange(!enabled)}
      className={`relative h-6 w-11 rounded-full border transition ${
        enabled
          ? "border-red-500/40 bg-red-500"
          : "border-white/10 bg-white/[0.06]"
      }`}
    >
      <span
        className={`absolute top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-white shadow-sm transition-all ${
          enabled ? "left-[22px]" : "left-[2px]"
        }`}
      />
    </button>
  );
}

/* ============================================================
   SELECT
============================================================ */

function SelectInput({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (value: string) => void;
  options: string[];
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 min-w-[170px] appearance-none rounded-md border border-white/10 bg-black/40 px-3 pr-9 text-xs text-white/70 outline-none transition focus:border-red-500/50"
      >
        {options.map((option) => (
          <option key={option} value={option} className="bg-[#0b0b0b]">
            {option}
          </option>
        ))}
      </select>

      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/25" />
    </div>
  );
}

/* ============================================================
   NUMBER INPUT
============================================================ */

function NumberInput({
  value,
  onChange,
  suffix,
  min = 0,
  max = 100,
}: {
  value: number;
  onChange: (value: number) => void;
  suffix?: string;
  min?: number;
  max?: number;
}) {
  return (
    <div className="relative">
      <Input
        type="number"
        min={min}
        max={max}
        value={value}
        onChange={(event) => {
          const nextValue = Number(event.target.value);

          if (Number.isNaN(nextValue)) return;

          onChange(Math.min(max, Math.max(min, nextValue)));
        }}
        className={`h-10 w-[120px] border-white/10 bg-black/40 text-right text-xs text-white ${
          suffix ? "pr-10" : ""
        }`}
      />

      {suffix && (
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-white/25">
          {suffix}
        </span>
      )}
    </div>
  );
}

/* ============================================================
   SYSTEM STATUS
============================================================ */

function SystemStatus({
  icon: Icon,
  label,
  description,
}: {
  icon: React.ElementType;
  label: string;
  description: string;
}) {
  return (
    <div className="flex items-center justify-between px-5 py-4 sm:px-6">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03]">
          <Icon className="h-4 w-4 text-white/40" />
        </div>

        <div>
          <p className="text-xs font-medium text-white/70">{label}</p>
          <p className="mt-0.5 text-[10px] text-white/25">{description}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/5 px-2.5 py-1">
        <span className="relative flex h-1.5 w-1.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-50" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
        </span>

        <span className="text-[8px] uppercase tracking-[0.15em] text-emerald-400">
          Operational
        </span>
      </div>
    </div>
  );
}

/* ============================================================
   MAIN COMPONENT
============================================================ */

export default function Settings() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const [settings, setSettings] = useState<SettingsState>(initialSettings);

  const [saved, setSaved] = useState(false);

  const updateSetting = <K extends keyof SettingsState>(
    key: K,
    value: SettingsState[K],
  ) => {
    setSettings((current) => ({
      ...current,
      [key]: value,
    }));

    setSaved(false);
  };

  const saveSettings = () => {
    /*
     * Replace this with your API request later.
     *
     * Example:
     *
     * await fetch("/api/admin/settings", {
     *   method: "PATCH",
     *   headers: {
     *     "Content-Type": "application/json",
     *   },
     *   body: JSON.stringify(settings),
     * });
     */

    setSaved(true);

    window.setTimeout(() => {
      setSaved(false);
    }, 2500);
  };

  const resetSettings = () => {
    setSettings(initialSettings);
    setSaved(false);
  };

  return (
    <div className="flex min-h-screen bg-[#050505] text-white">
      <AdminSidebar
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      <div className="min-w-0 flex-1 lg:pl-[260px]">
        {/* Background */}
        <div className="pointer-events-none fixed inset-0 overflow-hidden">
          <div className="absolute left-1/2 top-[-300px] h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-red-900/20 blur-[160px]" />
        </div>

        {/* =====================================================
            HEADER
        ====================================================== */}

        <header className="relative z-20 border-b border-white/[0.07]">
          <div className="mx-auto flex h-20 max-w-[1600px] items-center justify-between px-5 sm:px-6 lg:px-10">
            <div className="flex items-center gap-4 sm:gap-5">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open sidebar"
                className="flex h-9 w-9 items-center justify-center rounded-md border border-white/10 bg-white/[0.03] lg:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>

              <Link
                href="/admin"
                className="hidden h-9 w-9 items-center justify-center rounded-md border border-white/10 bg-white/[0.03] transition hover:border-red-500/30 hover:bg-red-500/10 lg:flex"
              >
                <ArrowLeft className="h-4 w-4" />
              </Link>

              <div>
                <p className="text-sm font-semibold tracking-[0.25em]">
                  AUTO-VISION
                </p>

                <p className="mt-0.5 text-[9px] uppercase tracking-[0.2em] text-white/30">
                  System Configuration
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* =====================================================
            PAGE HEADER
        ====================================================== */}

        <section className="relative mx-auto max-w-[1600px] px-5 pb-8 pt-10 sm:px-6 lg:px-10 lg:pt-12">
          <div className="mb-5 flex items-center gap-3">
            <span className="h-px w-10 bg-red-500" />

            <span className="text-xs uppercase tracking-[0.3em] text-red-400">
              Administration
            </span>
          </div>

          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-red-500/20 bg-red-500/10">
                  <SettingsIcon className="h-5 w-5 text-red-400" />
                </div>

                <h1 className="text-4xl font-semibold tracking-[-0.04em] md:text-6xl">
                  Settings
                  <span className="text-white/30">.</span>
                </h1>
              </div>

              <p className="mt-5 max-w-2xl text-sm leading-7 text-white/45">
                Configure Auto-Vision platform behavior, AI services,
                inspections, notifications, security and user access.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={resetSettings}
                className="h-10 gap-2 border-white/10 bg-white/[0.03] text-xs text-white/60 hover:bg-white/[0.07] hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </Button>

              <Button
                type="button"
                onClick={saveSettings}
                className="h-10 gap-2 bg-red-600 px-5 text-xs uppercase tracking-[0.12em] hover:bg-red-500"
              >
                {saved ? (
                  <>
                    <Check className="h-4 w-4" />
                    Saved
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    Save Changes
                  </>
                )}
              </Button>
            </div>
          </div>
        </section>

        {/* =====================================================
            SETTINGS
        ====================================================== */}

        <main className="relative mx-auto max-w-[1600px] px-5 pb-24 sm:px-6 lg:px-10">
          <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
            {/* =================================================
                LEFT COLUMN
            ================================================== */}

            <div className="space-y-5">
              {/* GENERAL */}

              <SettingsSection
                icon={SettingsIcon}
                title="General"
                description="Basic configuration for the Auto-Vision platform."
              >
                <SettingRow
                  title="Platform Name"
                  description="Name displayed throughout the administration interface."
                >
                  <Input
                    value={settings.platformName}
                    onChange={(event) =>
                      updateSetting("platformName", event.target.value)
                    }
                    className="h-10 w-full border-white/10 bg-black/40 text-xs text-white sm:w-[220px]"
                  />
                </SettingRow>

                <SettingRow
                  title="Timezone"
                  description="Timezone used for reports, inspections and activity logs."
                >
                  <SelectInput
                    value={settings.timezone}
                    onChange={(value) => updateSetting("timezone", value)}
                    options={[
                      "Asia/Colombo",
                      "Asia/Kolkata",
                      "Asia/Dubai",
                      "Europe/London",
                      "UTC",
                    ]}
                  />
                </SettingRow>

                <SettingRow
                  title="Date Format"
                  description="Default format used when displaying dates."
                >
                  <SelectInput
                    value={settings.dateFormat}
                    onChange={(value) => updateSetting("dateFormat", value)}
                    options={["DD/MM/YYYY", "MM/DD/YYYY", "YYYY-MM-DD"]}
                  />
                </SettingRow>

                <SettingRow
                  title="Maintenance Mode"
                  description="Temporarily prevent normal users from accessing the platform."
                >
                  <Toggle
                    enabled={settings.maintenanceMode}
                    onChange={(value) =>
                      updateSetting("maintenanceMode", value)
                    }
                    label="Maintenance mode"
                  />
                </SettingRow>
              </SettingsSection>

              {/* AI */}

              <SettingsSection
                icon={Bot}
                title="AI & Prediction"
                description="Control AI assistance, prediction confidence and safety behavior."
              >
                <SettingRow
                  title="AI Assistance"
                  description="Enable the AI assistant for user questions and platform assistance."
                >
                  <Toggle
                    enabled={settings.aiAssistance}
                    onChange={(value) => updateSetting("aiAssistance", value)}
                    label="AI assistance"
                  />
                </SettingRow>

                <SettingRow
                  title="Prediction Confidence Threshold"
                  description="Minimum confidence required for an AI prediction to be considered reliable."
                >
                  <NumberInput
                    value={settings.predictionThreshold}
                    onChange={(value) =>
                      updateSetting("predictionThreshold", value)
                    }
                    suffix="%"
                  />
                </SettingRow>

                <SettingRow
                  title="Human Review"
                  description="Send low-confidence or uncertain AI results to a human reviewer."
                >
                  <Toggle
                    enabled={settings.humanReview}
                    onChange={(value) => updateSetting("humanReview", value)}
                    label="Human review"
                  />
                </SettingRow>

                <SettingRow
                  title="Unsafe Request Blocking"
                  description="Automatically block AI requests that violate platform safety policies."
                >
                  <Toggle
                    enabled={settings.unsafeRequestBlocking}
                    onChange={(value) =>
                      updateSetting("unsafeRequestBlocking", value)
                    }
                    label="Unsafe request blocking"
                  />
                </SettingRow>
              </SettingsSection>

              {/* INSPECTIONS */}

              <SettingsSection
                icon={Shield}
                title="Inspections"
                description="Configure vehicle inspection processing and approval workflows."
              >
                <SettingRow
                  title="Automatic Inspection Processing"
                  description="Automatically process submitted inspection data using AI."
                >
                  <Toggle
                    enabled={settings.autoInspection}
                    onChange={(value) => updateSetting("autoInspection", value)}
                    label="Automatic inspection processing"
                  />
                </SettingRow>

                <SettingRow
                  title="Inspector Approval"
                  description="Require an inspector to approve AI-generated inspection results."
                >
                  <Toggle
                    enabled={settings.inspectorApproval}
                    onChange={(value) =>
                      updateSetting("inspectorApproval", value)
                    }
                    label="Inspector approval"
                  />
                </SettingRow>

                <SettingRow
                  title="Minimum Image Quality"
                  description="Minimum image quality score accepted for AI inspection."
                >
                  <NumberInput
                    value={settings.minimumImageQuality}
                    onChange={(value) =>
                      updateSetting("minimumImageQuality", value)
                    }
                    suffix="%"
                  />
                </SettingRow>
              </SettingsSection>

              {/* NOTIFICATIONS */}

              <SettingsSection
                icon={Bell}
                title="Notifications"
                description="Choose which events should generate administrator notifications."
              >
                <SettingRow
                  title="Email Notifications"
                  description="Allow the platform to send administrative email notifications."
                >
                  <Toggle
                    enabled={settings.emailNotifications}
                    onChange={(value) =>
                      updateSetting("emailNotifications", value)
                    }
                    label="Email notifications"
                  />
                </SettingRow>

                <SettingRow
                  title="Inspection Alerts"
                  description="Notify administrators when a new inspection requires attention."
                >
                  <Toggle
                    enabled={settings.inspectionAlerts}
                    onChange={(value) =>
                      updateSetting("inspectionAlerts", value)
                    }
                    label="Inspection alerts"
                  />
                </SettingRow>

                <SettingRow
                  title="Low Confidence Alerts"
                  description="Notify administrators when AI confidence falls below the configured threshold."
                >
                  <Toggle
                    enabled={settings.lowConfidenceAlerts}
                    onChange={(value) =>
                      updateSetting("lowConfidenceAlerts", value)
                    }
                    label="Low confidence alerts"
                  />
                </SettingRow>

                <SettingRow
                  title="AI Safety Alerts"
                  description="Notify administrators when an AI request is blocked or escalated."
                >
                  <Toggle
                    enabled={settings.safetyAlerts}
                    onChange={(value) => updateSetting("safetyAlerts", value)}
                    label="AI safety alerts"
                  />
                </SettingRow>
              </SettingsSection>

              {/* SECURITY */}

              <SettingsSection
                icon={Lock}
                title="Security"
                description="Authentication, session and account protection settings."
              >
                <SettingRow
                  title="Two-Factor Authentication"
                  description="Require administrators to use an additional authentication factor."
                >
                  <Toggle
                    enabled={settings.twoFactorAuth}
                    onChange={(value) => updateSetting("twoFactorAuth", value)}
                    label="Two-factor authentication"
                  />
                </SettingRow>

                <SettingRow
                  title="Login Protection"
                  description="Protect accounts against repeated failed login attempts."
                >
                  <Toggle
                    enabled={settings.loginProtection}
                    onChange={(value) =>
                      updateSetting("loginProtection", value)
                    }
                    label="Login protection"
                  />
                </SettingRow>

                <SettingRow
                  title="Session Timeout"
                  description="Automatically sign users out after a period of inactivity."
                >
                  <NumberInput
                    value={settings.sessionTimeout}
                    onChange={(value) => updateSetting("sessionTimeout", value)}
                    suffix="min"
                    min={5}
                    max={1440}
                  />
                </SettingRow>
              </SettingsSection>

              {/* USER MANAGEMENT */}

              <SettingsSection
                icon={Users}
                title="User Management"
                description="Configure registration and account approval behavior."
              >
                <SettingRow
                  title="Allow User Registration"
                  description="Allow new users to create accounts on the platform."
                >
                  <Toggle
                    enabled={settings.allowRegistration}
                    onChange={(value) =>
                      updateSetting("allowRegistration", value)
                    }
                    label="Allow user registration"
                  />
                </SettingRow>

                <SettingRow
                  title="Require Account Approval"
                  description="New accounts remain pending until approved by an administrator."
                >
                  <Toggle
                    enabled={settings.requireApproval}
                    onChange={(value) =>
                      updateSetting("requireApproval", value)
                    }
                    label="Require account approval"
                  />
                </SettingRow>

                <SettingRow
                  title="Default User Role"
                  description="Role automatically assigned to newly registered accounts."
                >
                  <SelectInput
                    value={settings.defaultUserRole}
                    onChange={(value) =>
                      updateSetting(
                        "defaultUserRole",
                        value as "User" | "Inspector",
                      )
                    }
                    options={["User", "Inspector"]}
                  />
                </SettingRow>
              </SettingsSection>
            </div>

            {/* =================================================
                RIGHT COLUMN
            ================================================== */}

            <div className="space-y-5">
              {/* SYSTEM STATUS */}

              <SettingsSection
                icon={Activity}
                title="System Status"
                description="Current health of Auto-Vision services."
              >
                <SystemStatus
                  icon={Server}
                  label="API Service"
                  description="Application backend"
                />

                <SystemStatus
                  icon={Database}
                  label="Database"
                  description="Primary data storage"
                />

                <SystemStatus
                  icon={Bot}
                  label="AI Service"
                  description="Prediction engine"
                />

                <SystemStatus
                  icon={Sparkles}
                  label="AI Assistance"
                  description="Assistant service"
                />
              </SettingsSection>

              {/* PLATFORM INFO */}

              <SettingsSection
                icon={Wrench}
                title="Platform"
                description="Application and environment information."
              >
                <div className="space-y-1 px-5 py-5 sm:px-6">
                  <div className="flex items-center justify-between py-2">
                    <span className="text-xs text-white/30">Version</span>
                    <span className="font-mono text-xs text-white/60">
                      v1.0.0
                    </span>
                  </div>

                  <div className="flex items-center justify-between py-2">
                    <span className="text-xs text-white/30">Environment</span>
                    <span className="rounded-full border border-blue-500/20 bg-blue-500/10 px-2 py-1 text-[8px] uppercase tracking-wider text-blue-400">
                      Development
                    </span>
                  </div>

                  <div className="flex items-center justify-between py-2">
                    <span className="text-xs text-white/30">AI Engine</span>
                    <span className="text-xs text-white/60">Active</span>
                  </div>

                  <div className="flex items-center justify-between py-2">
                    <span className="text-xs text-white/30">Last Backup</span>
                    <span className="text-xs text-white/60">Today, 03:00</span>
                  </div>
                </div>
              </SettingsSection>

              {/* QUICK SECURITY */}

              <div className="rounded-xl border border-white/[0.08] bg-white/[0.025] p-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-purple-500/20 bg-purple-500/10">
                    <KeyRound className="h-4 w-4 text-purple-400" />
                  </div>

                  <div>
                    <p className="text-sm font-medium text-white/80">
                      Security Status
                    </p>
                    <p className="mt-1 text-xs text-white/30">
                      Your current security configuration.
                    </p>
                  </div>
                </div>

                <div className="mt-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-white/40">
                      Login protection
                    </span>

                    <span
                      className={`text-[9px] uppercase tracking-wider ${
                        settings.loginProtection
                          ? "text-emerald-400"
                          : "text-red-400"
                      }`}
                    >
                      {settings.loginProtection ? "Enabled" : "Disabled"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-xs text-white/40">2FA</span>

                    <span
                      className={`text-[9px] uppercase tracking-wider ${
                        settings.twoFactorAuth
                          ? "text-emerald-400"
                          : "text-yellow-400"
                      }`}
                    >
                      {settings.twoFactorAuth ? "Enabled" : "Recommended"}
                    </span>
                  </div>
                </div>
              </div>

              {/* SAVE CARD */}

              <div className="rounded-xl border border-red-500/20 bg-red-500/[0.04] p-5">
                <div className="flex items-start gap-3">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />

                  <div>
                    <p className="text-xs font-medium text-white/70">
                      Configuration Changes
                    </p>

                    <p className="mt-2 text-[10px] leading-5 text-white/30">
                      Changes to AI, security and platform settings may affect
                      all users. Review your configuration before saving.
                    </p>
                  </div>
                </div>

                <Button
                  type="button"
                  onClick={saveSettings}
                  className="mt-4 h-9 w-full gap-2 bg-red-600 text-[10px] uppercase tracking-[0.12em] hover:bg-red-500"
                >
                  <Save className="h-3.5 w-3.5" />
                  Apply Configuration
                </Button>
              </div>

              {/* DANGER ZONE */}

              <section className="overflow-hidden rounded-xl border border-red-500/20 bg-red-500/[0.025]">
                <div className="border-b border-red-500/10 px-5 py-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-500/20 bg-red-500/10">
                      <AlertTriangle className="h-4 w-4 text-red-400" />
                    </div>

                    <div>
                      <h2 className="text-sm font-semibold text-red-300">
                        Danger Zone
                      </h2>

                      <p className="mt-1 text-xs text-white/25">
                        Destructive system operations.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-3 p-5">
                  <Button
                    type="button"
                    variant="outline"
                    className="h-10 w-full justify-start gap-2 border-white/10 bg-transparent text-xs text-white/50 hover:border-white/20 hover:bg-white/[0.05] hover:text-white"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Export System Data
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    className="h-10 w-full justify-start gap-2 border-red-500/20 bg-transparent text-xs text-red-400 hover:bg-red-500/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Clear AI Interaction History
                  </Button>
                </div>
              </section>
            </div>
          </div>

          {/* =================================================
              BOTTOM SAVE BAR
          ================================================== */}

          <div className="sticky bottom-4 z-30 mt-8 rounded-xl border border-white/10 bg-[#0a0a0a]/90 p-3 shadow-2xl backdrop-blur-xl">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3 px-2">
                <div
                  className={`h-2 w-2 rounded-full ${
                    saved ? "bg-emerald-400" : "bg-yellow-400"
                  }`}
                />

                <p className="text-xs text-white/40">
                  {saved
                    ? "All configuration changes have been saved."
                    : "Review your configuration before applying changes."}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={resetSettings}
                  className="h-9 text-xs text-white/40 hover:bg-white/[0.05] hover:text-white"
                >
                  Reset
                </Button>

                <Button
                  type="button"
                  onClick={saveSettings}
                  className="h-9 gap-2 bg-red-600 px-4 text-xs hover:bg-red-500"
                >
                  {saved ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <Save className="h-3.5 w-3.5" />
                  )}

                  {saved ? "Saved" : "Save Changes"}
                </Button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
