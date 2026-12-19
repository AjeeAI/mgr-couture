"use client";

import { useState } from "react";
import PageHeader from "@/components/admin/PageHeader";
import ActionModal, { type ActionModalState } from "@/components/ui/ActionModal";
import Field from "@/components/ui/Field";
import { errorMessage, whatsappDigits, whatsappLink } from "@/lib/format";
import { useContactSettings, useInvalidateContactSettings } from "@/lib/queries/settings";

function ContactSettingsForm({ initial }: { initial: { number: string; display: string; email: string } }) {
  const invalidate = useInvalidateContactSettings();
  const [values, setValues] = useState(initial);
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);
  const [modal, setModal] = useState<ActionModalState | null>(null);
  const digits = whatsappDigits(values.number);

  const bind = (name: keyof typeof values) => ({
    value: values[name],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      setValues((v) => ({ ...v, [name]: e.target.value }));
      setError(undefined);
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (digits.length < 8 || digits.length > 15) {
      setError("Enter the full number with its country code.");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/settings/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ whatsapp_number: values.number, phone_display: values.display, email: values.email }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message);
      await invalidate();
      setModal({ type: "success", title: "Contact details saved", message: `Inquiries now go to WhatsApp +${digits}. The website has been updated.` });
    } catch (err) {
      setModal({ type: "error", title: "Not saved", message: errorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <form onSubmit={handleSubmit} noValidate className="space-y-7">
        <div className="grid md:grid-cols-2 gap-7">
          <Field
            label="WhatsApp number" required type="tel" error={error} {...bind("number")}
            hint={digits && <a href={whatsappLink(digits, "Test message from MGR Couture admin.")} target="_blank" rel="noopener noreferrer" className="text-mgr-primary hover:underline">Test wa.me/{digits} ↗</a>}
          />
          <Field label="Number as shown to clients" type="text" placeholder="+234 800 000 0000" {...bind("display")} />
        </div>
        <Field label="Email shown to clients" type="email" {...bind("email")} />
        <div className="flex justify-end">
          <button type="submit" disabled={saving} className="btn btn-primary">{saving ? "Saving..." : "Save contact details"}</button>
        </div>
      </form>
      <ActionModal state={modal} onClose={() => setModal(null)} />
    </>
  );
}

function DatabaseCheck() {
  const [state, setState] = useState<{ status: "idle" | "loading" | "ok" | "error"; text?: string }>({ status: "idle" });

  const check = async () => {
    setState({ status: "loading" });
    try {
      const res = await fetch("/api/cron/keep-alive");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setState({ status: "ok", text: `Connected, answered in ${data.durationMs} ms.` });
    } catch (err) {
      setState({ status: "error", text: errorMessage(err, "The database did not respond.") });
    }
  };

  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-5">
      <button type="button" onClick={check} disabled={state.status === "loading"} className="btn btn-outline">
        {state.status === "loading" ? "Checking..." : "Check connection"}
      </button>
      <p role="status" className={`font-body text-sm ${state.status === "error" ? "text-rose-400" : "text-emerald-400"}`}>{state.text}</p>
    </div>
  );
}

export default function AdminSettingsPage() {
  const { whatsappNumber, phoneDisplay, email, isLoading } = useContactSettings();
  return (
    <div>
      <PageHeader title="Settings" text="How clients reach you, and the health of your database." />
      <div className="space-y-6 max-w-3xl">
        <section className="card p-6 md:p-8">
          <h2 className="font-display text-xl text-mgr-foreground mb-2">Contact details</h2>
          <p className="font-body text-sm text-mgr-text-neutral mb-8 leading-relaxed">Every inquiry on the website opens a chat with this WhatsApp number.</p>
          {isLoading ? (
            <div className="h-56 rounded-xl bg-mgr-background/50 animate-pulse" aria-busy="true" />
          ) : (
            <ContactSettingsForm initial={{ number: whatsappNumber, display: phoneDisplay, email }} />
          )}
        </section>
        <section className="card p-6 md:p-8">
          <h2 className="font-display text-xl text-mgr-foreground mb-2">Database</h2>
          <p className="font-body text-sm text-mgr-text-neutral mb-6 leading-relaxed">
            Supabase pauses free projects after 7 quiet days. A scheduled check runs daily at 08:00 UTC to keep yours awake.
          </p>
          <DatabaseCheck />
        </section>
      </div>
    </div>
  );
}
