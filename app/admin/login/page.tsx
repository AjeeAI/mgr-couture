"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Field from "@/components/ui/Field";
import { IMAGES } from "@/lib/site";
import { getSupabaseBrowserClient } from "@/lib/supabase";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const found: typeof errors = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) found.email = "Please enter your email address.";
    if (!password) found.password = "Please enter your password.";
    setErrors(found);
    if (found.email || found.password) return;

    setLoading(true);
    try {
      const { error } = await getSupabaseBrowserClient().auth.signInWithPassword({ email: email.trim(), password });
      if (!error) {
        // Full page load so the server sees the new session cookie
        window.location.href = "/admin/dashboard";
        return;
      }
      setErrors({ form: error.message });
    } catch {
      setErrors({ form: "We could not reach the server. Please check your connection." });
    }
    setLoading(false);
  };

  return (
    <main className="min-h-dvh flex flex-col items-center justify-center px-6 py-12">
      <div className="card w-full max-w-md p-8 md:p-12 shadow-2xl">
        <div className="flex flex-col items-center mb-10">
          <Image src={IMAGES.logo} alt="MGR Couture" width={160} height={45} loading="eager" className="mb-6 h-10 w-auto" />
          <h1 className="font-display text-2xl text-mgr-foreground">Staff sign in</h1>
        </div>
        <form onSubmit={handleLogin} noValidate className="space-y-7">
          <Field label="Email" type="email" autoComplete="username" value={email} error={errors.email}
            onChange={(e) => { setEmail(e.target.value); setErrors({}); }} />
          <Field label="Password" type="password" autoComplete="current-password" value={password} error={errors.password}
            onChange={(e) => { setPassword(e.target.value); setErrors({}); }} />
          {errors.form && (
            <p role="alert" className="p-4 bg-rose-950/40 border border-rose-500/40 rounded-xl text-rose-300 font-body text-sm">{errors.form}</p>
          )}
          <button type="submit" disabled={loading} className="btn btn-primary w-full">{loading ? "Signing in..." : "Sign in"}</button>
        </form>
      </div>
      <Link href="/" className="mt-8 font-body text-sm text-mgr-text-neutral hover:text-mgr-primary">Back to website</Link>
    </main>
  );
}
