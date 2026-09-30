"use client";

import React, { useState } from "react";
import { Lock, ShieldCheck, Key, AlertCircle, Loader2 } from "lucide-react";
import { useAdminAuth } from "../../lib/auth-context";
import { Button } from "@techstore/ui";

export default function AdminLoginPage() {
  const { login } = useAdminAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [twoFactorCode, setTwoFactorCode] = useState("");
  const [requires2FA, setRequires2FA] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setIsLoading(true);

    try {
      const res = await login(
        email.trim(),
        password,
        twoFactorCode.trim() || undefined,
      );

      if (res.requires2FA) {
        setRequires2FA(true);
      }
    } catch (err: any) {
      setErrorMessage(
        err.message || "Authentication rejected. Invalid credentials or insufficient permissions.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-void-950">
      {/* Background Ambient Glow */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[500px] bg-primary-600/10 blur-[150px] rounded-full" />
      <div className="pointer-events-none absolute right-10 bottom-10 w-[400px] h-[400px] bg-accent-violet/10 blur-[140px] rounded-full" />

      <div className="relative w-full max-w-md space-y-6">
        {/* Top Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex h-12 w-12 rounded-2xl bg-gradient-to-br from-primary-500 via-accent-violet to-accent-cyan items-center justify-center text-white shadow-glow-sm">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-extrabold text-white font-display">
            Administrative Portal
          </h1>
          <p className="text-xs text-neutral-400">
            Defense-in-depth authorization with mandatory TOTP 2FA.
          </p>
        </div>

        {errorMessage && (
          <div className="p-3.5 rounded-2xl bg-rose-950/40 border border-rose-500/30 text-rose-300 text-xs flex items-center space-x-3">
            <AlertCircle className="h-5 w-5 text-rose-400 flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Login Card */}
        <form
          onSubmit={handleSubmit}
          className="rounded-3xl bg-void-900 border border-white/10 p-8 space-y-5 shadow-2xl shadow-primary-950/40"
        >
          <div className="space-y-1">
            <label className="text-xs font-semibold text-neutral-300">
              Administrative Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@techstore.com"
              className="w-full bg-void-850 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-primary-500 font-mono"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-neutral-300">
              Master Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••••••"
              className="w-full bg-void-850 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-primary-500"
            />
          </div>

          {requires2FA && (
            <div className="space-y-1 p-3.5 rounded-2xl bg-primary-950/50 border border-primary-500/40 animate-fade-in">
              <label className="text-xs font-bold text-primary-300 flex items-center gap-1.5">
                <Key className="h-3.5 w-3.5" />
                MANDATORY 2FA: TOTP Code
              </label>
              <input
                type="text"
                required
                maxLength={6}
                value={twoFactorCode}
                onChange={(e) => setTwoFactorCode(e.target.value)}
                placeholder="123456"
                className="w-full bg-void-850 border border-primary-500/40 rounded-xl px-3.5 py-2 text-base text-white placeholder-neutral-500 font-mono tracking-widest text-center focus:outline-none focus:border-primary-400"
              />
              <p className="text-[10px] text-neutral-400 text-center pt-1">
                Enter code from Google Authenticator, 1Password, or YubiKey
              </p>
            </div>
          )}

          <Button
            type="submit"
            variant="glow"
            size="lg"
            disabled={isLoading}
            className="w-full flex items-center justify-center space-x-2"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                <span>Validating ASVS Tokens...</span>
              </>
            ) : (
              <>
                <Lock className="h-4 w-4 mr-1.5" />
                <span>{requires2FA ? "Verify TOTP & Authenticate" : "Authorize Session"}</span>
              </>
            )}
          </Button>

          {/* Seed accounts dev hint */}
          <div className="pt-2 border-t border-white/5 text-[11px] text-neutral-500 space-y-1">
            <div className="font-semibold text-neutral-400">Default Staff Access:</div>
            <div>• Super Admin: <code className="text-primary-400">admin@techstore.com</code> / <code className="text-neutral-300">AdminPassword123!</code></div>
            <div>• Manager: <code className="text-primary-400">manager@techstore.com</code> / <code className="text-neutral-300">ManagerPassword123!</code></div>
          </div>
        </form>
      </div>
    </div>
  );
}
