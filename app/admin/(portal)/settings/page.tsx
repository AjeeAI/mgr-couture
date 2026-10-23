"use client";

import { useState } from "react";
import Link from "next/link";
import ActionModal from "@/components/ui/ActionModal";
import { useContactSettings, useInvalidateContactSettings } from "@/lib/queries/settings";

const SQL_INIT_SCRIPT = `-- Run this in your Supabase SQL Editor:
CREATE TABLE IF NOT EXISTS public.contact_settings (
  id text PRIMARY KEY DEFAULT 'contact',
  whatsapp_number text NOT NULL DEFAULT '2349065440091',
  phone_display text DEFAULT '+234 906 544 0091',
  email text DEFAULT 'contact@mgrcouture.com',
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.contact_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read contact settings"
  ON public.contact_settings FOR SELECT
  USING (true);

CREATE POLICY "Allow update contact settings"
  ON public.contact_settings FOR ALL
  USING (true)
  WITH CHECK (true);

INSERT INTO public.contact_settings (id, whatsapp_number, phone_display, email)
VALUES ('contact', '2349065440091', '+234 906 544 0091', 'contact@mgrcouture.com')
ON CONFLICT (id) DO NOTHING;`;

interface ConciergeFormProps {
  initialNumber: string;
  initialDisplay: string;
  initialEmail: string;
  onSave: (values: { number: string; display: string; email: string }) => Promise<void>;
  saving: boolean;
}

function ConciergeSettingsForm({
  initialNumber,
  initialDisplay,
  initialEmail,
  onSave,
  saving,
}: ConciergeFormProps) {
  const [inputNumber, setInputNumber] = useState(initialNumber);
  const [inputDisplay, setInputDisplay] = useState(initialDisplay);
  const [inputEmail, setInputEmail] = useState(initialEmail);
  const [numberError, setNumberError] = useState<string | null>(null);

  // Clean raw number for wa.me link preview
  const cleanNumber = inputNumber.replace(/\D/g, "");
  const testWhatsAppUrl = cleanNumber
    ? `https://wa.me/${cleanNumber}?text=${encodeURIComponent("Hello MGR Couture, testing the concierge line from Admin Terminal.")}`
    : "";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setNumberError(null);

    if (!inputNumber.trim()) {
      setNumberError("Please provide a destination WhatsApp phone number.");
      return;
    }

    if (cleanNumber.length < 7) {
      setNumberError("Please enter a valid international number with country code (at least 7 digits).");
      return;
    }

    onSave({ number: inputNumber, display: inputDisplay, email: inputEmail });
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6 pt-6 border-t border-mgr-primary/10">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* WhatsApp Number Input */}
        <div>
          <label className="block font-body text-[10px] text-mgr-text-neutral mb-2 uppercase tracking-widest">
            Destination WhatsApp Number *
          </label>
          <input
            type="text"
            value={inputNumber}
            onChange={(e) => {
              setInputNumber(e.target.value);
              if (numberError) setNumberError(null);
            }}
            placeholder="e.g. 2349065440091 or +234 906 544 0091"
            className={`w-full bg-mgr-background/60 border-b py-2 px-1 text-mgr-foreground font-mono text-sm outline-none transition-colors ${
              numberError 
                ? "border-rose-400 focus:border-rose-400" 
                : "border-mgr-primary/30 focus:border-mgr-secondary"
            }`}
          />
          {numberError ? (
            <p className="mt-1.5 text-rose-400 font-body text-[11px] tracking-wide flex items-center gap-1.5 animate-fade-in">
              <span className="text-[10px]">⚠</span> {numberError}
            </p>
          ) : (
            <p className="mt-1.5 font-body text-[10px] text-mgr-text-neutral/70">
              Country code + phone with no leading zeroes (e.g. 2349065440091 for Nigeria, 15551234567 for US).
            </p>
          )}
        </div>

        {/* Display Phone Input */}
        <div>
          <label className="block font-body text-[10px] text-mgr-text-neutral mb-2 uppercase tracking-widest">
            Formatted Display Number
          </label>
          <input
            type="text"
            value={inputDisplay}
            onChange={(e) => setInputDisplay(e.target.value)}
            placeholder="e.g. +234 906 544 0091"
            className="w-full bg-mgr-background/60 border-b border-mgr-primary/30 focus:border-mgr-secondary py-2 px-1 text-mgr-foreground font-body text-sm outline-none transition-colors"
          />
          <p className="mt-1.5 font-body text-[10px] text-mgr-text-neutral/70">
            Human-friendly format shown in emails or client documentation.
          </p>
        </div>

      </div>

      {/* Email Input */}
      <div>
        <label className="block font-body text-[10px] text-mgr-text-neutral mb-2 uppercase tracking-widest">
          Concierge Email Address
        </label>
        <input
          type="email"
          value={inputEmail}
          onChange={(e) => setInputEmail(e.target.value)}
          placeholder="contact@mgrcouture.com"
          className="w-full bg-transparent border-b border-mgr-primary/30 focus:border-mgr-secondary py-2 px-1 text-mgr-foreground font-body text-sm outline-none transition-colors"
        />
      </div>

      {/* Live WhatsApp Link Preview & Test — Fully Clickable & Openable */}
      <div className="p-4 bg-mgr-background/40 border border-mgr-primary/10 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="block font-body text-[10px] text-mgr-primary uppercase tracking-widest mb-1">
            Generated WhatsApp Handoff Link:
          </span>
          {cleanNumber ? (
            <a
              href={testWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-xs text-mgr-primary hover:underline break-all inline-flex items-center gap-1"
              title="Click to open WhatsApp link"
            >
              https://wa.me/{cleanNumber} ↗
            </a>
          ) : (
            <span className="font-mono text-xs text-mgr-text-neutral/50">
              Enter phone number above...
            </span>
          )}
        </div>

        {cleanNumber && (
          <a
            href={testWhatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 bg-emerald-950/60 text-emerald-300 border border-emerald-500/30 rounded font-body text-xs uppercase tracking-wider hover:bg-emerald-900/60 transition-colors whitespace-nowrap text-center"
          >
            ↗ Test WhatsApp Chat
          </a>
        )}
      </div>

      {/* Submit Button */}
      <div className="flex justify-end pt-2">
        <button
          type="submit"
          disabled={saving || !cleanNumber}
          className="px-8 py-3 bg-mgr-primary/20 text-mgr-primary border border-mgr-primary/50 font-body text-xs uppercase tracking-widest hover:bg-mgr-primary hover:text-mgr-background transition-all font-bold disabled:opacity-50 cursor-pointer"
        >
          {saving ? "Saving Settings..." : "Save Concierge Settings"}
        </button>
      </div>
    </form>
  );
}

export default function AdminSettingsPage() {
  const { whatsappNumber, phoneDisplay, email, isDefault, tableMissing, isLoading } = useContactSettings();
  const invalidateContactSettings = useInvalidateContactSettings();

  const [savingSettings, setSavingSettings] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);

  // ActionModal state
  const [modalConfig, setModalConfig] = useState<{
    isOpen: boolean;
    type: 'confirm' | 'success' | 'error' | 'loading';
    title: string;
    message: string;
    onConfirm?: () => void;
  }>({
    isOpen: false,
    type: 'success',
    title: '',
    message: '',
  });

  // Database Ping state
  const [pingStatus, setPingStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [pingResult, setPingResult] = useState<{
    durationMs?: number;
    timestamp?: string;
    message?: string;
    error?: string;
  } | null>(null);

  const handleTestPing = async () => {
    setPingStatus("loading");
    setPingResult(null);

    try {
      const res = await fetch("/api/cron/keep-alive");
      const data = await res.json();

      if (res.ok) {
        setPingStatus("success");
        setPingResult({
          durationMs: data.durationMs,
          timestamp: data.timestamp,
          message: data.message,
        });
      } else {
        setPingStatus("error");
        setPingResult({
          error: data.error || data.message || "Failed to reach database",
        });
      }
    } catch (err: unknown) {
      setPingStatus("error");
      const errMsg = err instanceof Error ? err.message : "Network error during ping";
      setPingResult({ error: errMsg });
    }
  };

  const handleSaveContactSettings = async (values: { number: string; display: string; email: string }) => {
    setSavingSettings(true);

    try {
      const res = await fetch("/api/settings/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          whatsapp_number: values.number,
          phone_display: values.display,
          email: values.email,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.error === "TABLE_NOT_FOUND") {
          setModalConfig({
            isOpen: true,
            type: "error",
            title: "Database Table Required",
            message: "The 'contact_settings' table does not exist in Supabase yet. Please copy and run the SQL initialization script shown on this page in your Supabase SQL editor.",
          });
        } else {
          setModalConfig({
            isOpen: true,
            type: "error",
            title: "Failed to Update Settings",
            message: data.message || "An unexpected error occurred while saving.",
          });
        }
        return;
      }

      await invalidateContactSettings();

      const cleanNum = values.number.replace(/\D/g, "");
      setModalConfig({
        isOpen: true,
        type: "success",
        title: "Concierge Settings Saved",
        message: `Inquiries will now be routed directly to WhatsApp number +${cleanNum}. Changes are live across the public archive and contact forms.`,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Network error while saving settings";
      setModalConfig({
        isOpen: true,
        type: "error",
        title: "Network Error",
        message: msg,
      });
    } finally {
      setSavingSettings(false);
    }
  };

  const handleCopySql = () => {
    navigator.clipboard.writeText(SQL_INIT_SCRIPT);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 3000);
  };

  return (
    <div>
      <header className="mb-12">
        <h1 className="font-display text-3xl md:text-4xl text-mgr-foreground mb-2">
          Terminal Settings
        </h1>
        <p className="font-body text-sm text-mgr-text-neutral">
          Manage brand configuration, concierge routing, and database telemetry.
        </p>
      </header>

      <div className="space-y-8 max-w-3xl">
        
        {/* WhatsApp Concierge Routing Card */}
        <div className="bg-mgr-surface border border-mgr-primary/10 p-8 rounded-2xl shadow-lg">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="font-display text-xl text-mgr-foreground mb-1">
                WhatsApp Concierge Routing
              </h2>
              <p className="font-body text-xs text-mgr-text-neutral leading-relaxed">
                Configure the destination WhatsApp phone number for lookbook drawer inquiries and client consultations.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className={`inline-flex items-center gap-2 font-body text-xs ${tableMissing ? 'text-amber-400' : 'text-emerald-400'}`}>
                <span className={`w-2 h-2 rounded-full ${tableMissing ? 'bg-amber-400' : 'bg-emerald-400'} animate-pulse`}></span>
                {tableMissing ? 'Table Not Created' : isDefault ? 'Using Default Number' : 'Live from Database'}
              </span>
            </div>
          </div>

          {/* Database Setup Banner (if table is not yet created in Supabase) */}
          {tableMissing && (
            <div className="my-6 p-5 bg-amber-950/30 border border-amber-500/30 rounded-xl">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-body text-xs text-amber-300 font-semibold uppercase tracking-wider mb-1">
                    First-Time Database Setup Required
                  </p>
                  <p className="font-body text-xs text-amber-200/80 leading-relaxed mb-3">
                    To persist contact changes in Supabase, run this one-time SQL script in your Supabase project dashboard (<b>SQL Editor</b> &rarr; <b>New Query</b> &rarr; <b>Run</b>).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopySql}
                  className="px-3 py-1.5 bg-amber-500/20 text-amber-300 border border-amber-500/40 rounded text-[11px] font-body uppercase tracking-wider hover:bg-amber-500/30 transition-colors whitespace-nowrap cursor-pointer"
                >
                  {copiedSql ? "✓ Copied to Clipboard!" : "Copy SQL Script"}
                </button>
              </div>
              <pre className="p-3 bg-black/60 rounded text-[10px] text-amber-100 font-mono overflow-x-auto max-h-36">
                {SQL_INIT_SCRIPT}
              </pre>
            </div>
          )}

          {/* Settings Form */}
          {isLoading ? (
            <div className="py-12 text-center font-body text-xs text-mgr-text-neutral tracking-widest uppercase">
              Loading concierge settings...
            </div>
          ) : (
            <ConciergeSettingsForm
              key={whatsappNumber}
              initialNumber={whatsappNumber || "2349065440091"}
              initialDisplay={phoneDisplay || "+234 906 544 0091"}
              initialEmail={email || "contact@mgrcouture.com"}
              onSave={handleSaveContactSettings}
              saving={savingSettings}
            />
          )}
        </div>

        {/* Supabase Keep-Alive & Database Telemetry Card */}
        <div className="bg-mgr-surface border border-mgr-primary/10 p-8 rounded-2xl shadow-lg">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="font-display text-xl text-mgr-foreground mb-1">
                Database Heartbeat & Anti-Pause Pinger
              </h2>
              <p className="font-body text-xs text-mgr-text-neutral leading-relaxed">
                Supabase free projects automatically pause after 7 days of inactivity. An automated daily heartbeat cron job keeps your database engine active and responsive.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-mgr-primary/10 mt-4">
            <div>
              <span className="block font-body text-[10px] text-mgr-text-neutral uppercase tracking-widest mb-1">
                Automated Schedule
              </span>
              <a
                href="https://vercel.com/docs/cron-jobs"
                target="_blank"
                rel="noopener noreferrer"
                className="font-body text-xs text-mgr-foreground hover:text-mgr-primary transition-colors font-mono inline-flex items-center gap-1"
                title="View Vercel Cron documentation"
              >
                Daily at 08:00 UTC (Vercel Cron) ↗
              </a>
            </div>
            <div>
              <span className="block font-body text-[10px] text-mgr-text-neutral uppercase tracking-widest mb-1">
                Heartbeat Endpoint
              </span>
              <a
                href="/api/cron/keep-alive"
                target="_blank"
                rel="noopener noreferrer"
                className="font-body text-xs text-mgr-primary hover:underline font-mono inline-flex items-center gap-1"
                title="Trigger and test heartbeat endpoint in a new tab"
              >
                /api/cron/keep-alive ↗
              </a>
            </div>
            <div>
              <span className="block font-body text-[10px] text-mgr-text-neutral uppercase tracking-widest mb-1">
                Engine Status
              </span>
              <span className="inline-flex items-center gap-2 font-body text-xs text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                Active & Warming
              </span>
            </div>
          </div>

          {/* Manual Ping Trigger */}
          <div className="mt-6 pt-6 border-t border-mgr-primary/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <button
              onClick={handleTestPing}
              disabled={pingStatus === "loading"}
              className="px-6 py-2.5 bg-mgr-primary/15 text-mgr-primary border border-mgr-primary/40 font-body text-xs uppercase tracking-widest hover:bg-mgr-primary hover:text-mgr-background transition-all font-semibold disabled:opacity-50 cursor-pointer"
            >
              {pingStatus === "loading" ? "Pinging Supabase Engine..." : "⚡ Test Ping Database Now"}
            </button>

            {pingResult && (
              <div className="font-body text-xs">
                {pingStatus === "success" && (
                  <p className="text-emerald-400 flex items-center gap-2">
                    <span>✓ Active ({pingResult.durationMs}ms)</span>
                    <span className="text-mgr-text-neutral/60 text-[10px]">
                      {new Date(pingResult.timestamp || "").toLocaleTimeString()}
                    </span>
                  </p>
                )}
                {pingStatus === "error" && (
                  <p className="text-red-400">
                    ✕ Ping failed: {pingResult.error}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Media Storage (Cloudinary) Card */}
        <div className="bg-mgr-surface border border-mgr-primary/10 p-8 rounded-2xl shadow-lg">
          <h2 className="font-display text-xl text-mgr-foreground mb-2">
            Media Storage (Cloudinary)
          </h2>
          <p className="font-body text-xs text-mgr-text-neutral mb-6 leading-relaxed">
            High-resolution lookbook assets and boutique photography are served and stored via Cloudinary.
          </p>

          <div className="pt-4 border-t border-mgr-primary/10">
            <Link
              href="/admin/catalog"
              className="inline-block px-6 py-2.5 bg-mgr-primary/10 text-mgr-primary border border-mgr-primary/30 font-body text-xs uppercase tracking-widest hover:bg-mgr-primary hover:text-mgr-background transition-all"
            >
              Manage Lookbook & Catalog &rarr;
            </Link>
          </div>
        </div>

      </div>

      {/* Global Feedback Action Modal */}
      <ActionModal
        {...modalConfig}
        onClose={() => setModalConfig((prev) => ({ ...prev, isOpen: false }))}
      />
    </div>
  );
}
