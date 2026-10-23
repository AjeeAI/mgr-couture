"use client";

import { useState } from "react";
import Image from "next/image";
import { createBrowserClient } from '@supabase/ssr';

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState("");

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
  const supabase = createBrowserClient(supabaseUrl, supabaseAnonKey);

  const validate = () => {
    const errs: { email?: string; password?: string } = {};

    if (!email.trim()) {
      errs.email = "Please enter your administrative email address.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errs.email = "Please enter a valid email address (e.g. admin@mgrcouture.com).";
    }

    if (!password) {
      errs.password = "Please enter your security passcode.";
    }

    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (!validate()) {
      return;
    }

    setStatus('loading');

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setStatus('error');
        setErrorMessage(error.message || "Invalid credentials or unauthorized terminal access.");
        return;
      }

      if (data.session) {
        // Force a slight delay to ensure cookie is written, then redirect
        setTimeout(() => {
          window.location.href = "/admin/dashboard"; // Hard redirect avoids router caching bugs
        }, 500);
      }
    } catch (err) {
      console.error("Unexpected login exception:", err);
      setStatus('error');
      setErrorMessage("An unexpected server connection error occurred.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-mgr-background selection:bg-mgr-primary/30 selection:text-white relative overflow-hidden px-6">
      
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-mgr-primary/5 rounded-full blur-[150px] pointer-events-none"></div>

      <div className="w-full max-w-md bg-mgr-surface border border-mgr-primary/20 p-10 md:p-14 relative z-10 shadow-2xl rounded-2xl">
        
        <div className="flex flex-col items-center mb-12">
          <Image 
            src="https://res.cloudinary.com/hewpj3ti/image/upload/v1785046551/mgr_logo_cropped_tua45d.png"
            alt="MGR Couture Admin"
            width={160}
            height={45}
            unoptimized
            className="mb-6 opacity-90 h-8 w-auto"
          />
          <h1 className="font-display text-2xl text-mgr-foreground text-center">
            Command Center
          </h1>
          <p className="font-body text-xs text-mgr-text-neutral mt-2 tracking-widest uppercase">
            Authorized Personnel Only
          </p>
        </div>

        <form onSubmit={handleLogin} noValidate className="space-y-8">
          
          {/* Admin Email Field */}
          <div className="relative">
            <label className="block font-body text-[10px] text-mgr-text-neutral mb-3 uppercase tracking-[0.2em]">
              Admin Email
            </label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldErrors.email) setFieldErrors(prev => ({ ...prev, email: undefined }));
              }}
              placeholder="admin@mgrcouture.com"
              className={`w-full bg-transparent border-0 border-b px-0 py-2 transition-colors placeholder:text-mgr-text-neutral/30 text-mgr-foreground font-body text-sm outline-none ${
                fieldErrors.email 
                  ? "border-rose-400 focus:border-rose-400" 
                  : "border-mgr-primary/30 focus:border-mgr-secondary"
              }`} 
            />
            {fieldErrors.email && (
              <p className="mt-2 text-rose-400 font-body text-[11px] tracking-wide flex items-center gap-1.5 animate-fade-in">
                <span className="text-[10px]">⚠</span> {fieldErrors.email}
              </p>
            )}
          </div>

          {/* Passcode Field */}
          <div className="relative">
            <label className="block font-body text-[10px] text-mgr-text-neutral mb-3 uppercase tracking-[0.2em]">
              Passcode
            </label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (fieldErrors.password) setFieldErrors(prev => ({ ...prev, password: undefined }));
              }}
              placeholder="••••••••"
              className={`w-full bg-transparent border-0 border-b px-0 py-2 transition-colors placeholder:text-mgr-text-neutral/30 text-mgr-foreground font-body text-sm outline-none tracking-widest ${
                fieldErrors.password 
                  ? "border-rose-400 focus:border-rose-400" 
                  : "border-mgr-primary/30 focus:border-mgr-secondary"
              }`} 
            />
            {fieldErrors.password && (
              <p className="mt-2 text-rose-400 font-body text-[11px] tracking-wide flex items-center gap-1.5 animate-fade-in">
                <span className="text-[10px]">⚠</span> {fieldErrors.password}
              </p>
            )}
          </div>

          {/* Custom Inline Auth Error Banner */}
          {errorMessage && (
            <div className="p-3.5 bg-rose-950/40 border border-rose-500/40 rounded-xl text-rose-300 font-body text-xs flex items-center justify-center gap-2 text-center animate-fade-in">
              <span>⚠</span>
              <span>{errorMessage}</span>
            </div>
          )}

          <div className="pt-4">
            <button 
              type="submit" 
              disabled={status === 'loading'}
              className="w-full py-5 font-body text-xs uppercase tracking-[0.3em] transition-all duration-500 font-bold bg-mgr-primary/10 text-mgr-primary border border-mgr-primary/40 hover:bg-mgr-primary hover:text-mgr-background gold-bloom disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {status === 'loading' ? 'Authenticating...' : 'Access Terminal'}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
