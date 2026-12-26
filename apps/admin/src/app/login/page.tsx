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
        err.message || "Invalid email or password.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-studio-canvas">
      <div className="w-full max-w-md space-y-6">
        {/* Header */}
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-studio-signal" />
            <span className="font-display text-sm font-bold tracking-[0.06em] text-studio-ink">
              TECHSTORE OPS
            </span>
          </div>
          <h1 className="font-display text-2xl font-bold text-studio-ink tracking-tight">
            Administrative Access
          </h1>
          <p className="text-xs text-studio-ink-secondary flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-[#1b6b46]" />
            <span>Mandatory TOTP Two-Factor Authentication</span>
          </p>
        </div>

        {errorMessage && (
          <div className="p-3.5 rounded-md bg-[#fceeeb] border border-[#f0c6c1] text-[#b93226] text-xs flex items-center gap-2.5">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="rounded-lg bg-white border border-studio-border p-6 sm:p-8 space-y-5 shadow-studio-sm"
        >
          <div className="space-y-1">
            <label className="text-xs font-medium text-studio-ink-secondary">
              Staff Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@techstore.io"
              className="w-full bg-studio-canvas border border-studio-border-strong rounded-md px-3.5 py-2.5 text-sm text-studio-ink placeholder-studio-ink-muted focus:outline-none focus:border-studio-ink font-mono"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-studio-ink-secondary">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full bg-studio-canvas border border-studio-border-strong rounded-md px-3.5 py-2.5 text-sm text-studio-ink placeholder-studio-ink-muted focus:outline-none focus:border-studio-ink"
            />
          </div>

          {requires2FA && (
            <div className="space-y-1.5 p-3.5 rounded-md bg-studio-canvas border border-studio-border-strong animate-fade-in">
              <label className="text-xs font-semibold text-studio-ink flex items-center gap-1.5">
                <Key className="h-3.5 w-3.5" />
                Two-Factor Authentication
              </label>
              <input
                type="text"
                required
                maxLength={6}
                value={twoFactorCode}
                onChange={(e) => setTwoFactorCode(e.target.value)}
                placeholder="000000"
                className="w-full bg-white border border-studio-border-strong rounded-md px-3.5 py-2 text-base text-studio-ink placeholder-studio-ink-muted font-mono tracking-widest text-center focus:outline-none focus:border-studio-ink"
              />
              <p className="text-[10px] text-studio-ink-muted text-center pt-0.5">
                Enter the 6-digit code from your authenticator app
              </p>
            </div>
          )}

          <Button
            type="submit"
            variant="default"
            size="lg"
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Verifying...</span>
              </>
            ) : (
              <>
                <Lock className="h-4 w-4" />
                <span>{requires2FA ? "Verify TOTP & Sign In" : "Authenticate Credentials"}</span>
              </>
            )}
          </Button>

          <div className="pt-4 border-t border-studio-border text-[11px] text-studio-ink-muted space-y-1">
            <div className="font-medium text-studio-ink-secondary">Development Accounts:</div>
            <div className="font-mono">
              Super Admin: <span className="text-studio-ink">admin@techstore.com</span> / AdminPassword123!
            </div>
            <div className="font-mono">
              Manager: <span className="text-studio-ink">manager@techstore.com</span> / ManagerPassword123!
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
