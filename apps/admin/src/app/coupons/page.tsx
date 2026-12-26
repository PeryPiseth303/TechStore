"use client";

import React, { useState, useEffect } from "react";
import {
  Tag,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  Percent,
  DollarSign,
  Loader2,
  RefreshCw,
  X,
  Power,
} from "lucide-react";
import { adminApi } from "../../lib/admin-api";
import { formatPrice } from "../../lib/utils";
import { useAdminAuth } from "../../lib/auth-context";
import { Button } from "@techstore/ui";

export default function AdminCouponsPage() {
  const { hasRole } = useAdminAuth();
  const [coupons, setCoupons] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState<"PERCENT" | "AMOUNT">("PERCENT");
  const [discountValue, setDiscountValue] = useState("");
  const [minSpend, setMinSpend] = useState("");
  const [maxUses, setMaxUses] = useState("100");
  const [validUntil, setValidUntil] = useState("");

  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const fetchCoupons = async () => {
    setIsLoading(true);
    try {
      const data = await adminApi.coupons.list();
      setCoupons(Array.isArray(data) ? data : []);
    } catch (err: any) {
      console.error("Failed to load coupons:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const handleCopyCode = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(text);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleToggle = async (id: string, currentActive: boolean) => {
    setTogglingId(id);
    try {
      const updated = await adminApi.coupons.toggle(id, !currentActive);
      setCoupons((prev) => prev.map((c) => (c.id === id ? updated : c)));
    } catch (err: any) {
      alert(err.message || "Failed to update coupon status");
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await adminApi.coupons.delete(id);
      setDeleteConfirmId(null);
      setCoupons((prev) => prev.filter((c) => c.id !== id));
    } catch (err: any) {
      alert(err.message || "Failed to delete coupon");
    }
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const cleanCode = code.trim().toUpperCase();
    if (!cleanCode) {
      setErrorMessage("Enter a valid coupon code");
      return;
    }

    const numValue = parseFloat(discountValue);
    if (isNaN(numValue) || numValue <= 0) {
      setErrorMessage("Enter a valid discount value");
      return;
    }

    if (!validUntil) {
      setErrorMessage("Select an expiration date");
      return;
    }

    setIsCreating(true);

    try {
      const payload: any = {
        code: cleanCode,
        maxUses: parseInt(maxUses, 10) || 100,
        minSpend: minSpend ? Math.round(parseFloat(minSpend) * 100) : 0,
        validUntil: new Date(validUntil).toISOString(),
      };

      if (discountType === "PERCENT") {
        payload.discountPercent = Math.min(100, Math.round(numValue));
      } else {
        payload.discountAmount = Math.round(numValue * 100);
      }

      await adminApi.coupons.create(payload);
      setSuccessMessage(`Coupon '${cleanCode}' created.`);
      setCode("");
      setDiscountValue("");
      setMinSpend("");
      setMaxUses("100");
      setValidUntil("");
      setIsModalOpen(false);
      fetchCoupons();
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to create coupon");
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12 max-w-7xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-studio-border">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-wider text-studio-ink-muted">
            Pricing Rules
          </div>
          <h2 className="font-display text-2xl font-bold text-studio-ink tracking-tight mt-0.5">
            Promotions &amp; Coupons
          </h2>
          <p className="text-xs text-studio-ink-secondary mt-1">
            Configure voucher codes, minimum spend rules, expiration dates, and redemption caps.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchCoupons}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white hover:bg-studio-subtle text-studio-ink text-xs border border-studio-border transition-colors"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Refresh</span>
          </button>

          {hasRole(["SUPER_ADMIN", "MANAGER"]) && (
            <Button
              variant="default"
              size="sm"
              onClick={() => {
                setIsModalOpen(true);
                setErrorMessage(null);
              }}
              className="flex items-center gap-1.5"
            >
              <Plus className="h-4 w-4" />
              <span>Create Coupon</span>
            </Button>
          )}
        </div>
      </div>

      {successMessage && (
        <div className="p-3.5 rounded-md bg-[#ebf5ef] border border-[#c3e3d1] text-[#1b6b46] text-xs flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      <div className="rounded-lg bg-white border border-studio-border overflow-hidden">
        {isLoading ? (
          <div className="py-20 text-center space-y-3">
            <Loader2 className="h-6 w-6 animate-spin text-studio-ink mx-auto" />
            <p className="text-xs text-studio-ink-muted">Loading coupons...</p>
          </div>
        ) : coupons.length === 0 ? (
          <div className="py-20 text-center space-y-3">
            <Tag className="h-8 w-8 mx-auto text-studio-ink-muted" />
            <div className="text-sm font-semibold text-studio-ink">No coupons yet</div>
            <p className="text-xs text-studio-ink-secondary">
              Create your first voucher code to offer checkout discounts.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-studio-border bg-studio-canvas text-studio-ink-muted font-mono text-[11px] uppercase">
                  <th className="p-4 font-medium">Code</th>
                  <th className="p-4 font-medium">Discount</th>
                  <th className="p-4 font-medium">Min Spend</th>
                  <th className="p-4 font-medium">Redemptions</th>
                  <th className="p-4 font-medium">Expires</th>
                  <th className="p-4 font-medium">Status</th>
                  <th className="p-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-studio-border">
                {coupons.map((c) => {
                  const isExpired = new Date(c.validUntil) < new Date();
                  const percentUsed = Math.min(
                    100,
                    Math.round((c.usedCount / (c.maxUses || 100)) * 100),
                  );

                  return (
                    <tr key={c.id} className="hover:bg-studio-canvas/50 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-semibold text-studio-ink text-xs bg-studio-canvas border border-studio-border px-2.5 py-1 rounded">
                            {c.code}
                          </span>
                          <button
                            onClick={() => handleCopyCode(c.code)}
                            className="p-1 rounded text-studio-ink-muted hover:text-studio-ink transition-colors"
                            title="Copy code"
                          >
                            {copiedCode === c.code ? (
                              <Check className="h-3.5 w-3.5 text-[#1b6b46]" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      </td>

                      <td className="p-4 font-mono font-semibold text-[#1b6b46]">
                        {c.discountPercent
                          ? `${c.discountPercent}% OFF`
                          : c.discountAmount
                          ? `${formatPrice(c.discountAmount)} OFF`
                          : "0% OFF"}
                      </td>

                      <td className="p-4 font-mono text-studio-ink-secondary tabular-nums">
                        {c.minSpend > 0 ? formatPrice(c.minSpend) : "None"}
                      </td>

                      <td className="p-4">
                        <div className="font-mono text-xs text-studio-ink tabular-nums">
                          {c.usedCount} / {c.maxUses}
                        </div>
                        <div className="w-24 h-1 rounded-full bg-studio-muted overflow-hidden mt-1.5">
                          <div
                            className="h-full bg-studio-ink rounded-full"
                            style={{ width: `${percentUsed}%` }}
                          />
                        </div>
                      </td>

                      <td className="p-4">
                        <div
                          className={`font-mono ${
                            isExpired ? "text-[#b93226] font-semibold" : "text-studio-ink-secondary"
                          }`}
                        >
                          {new Date(c.validUntil).toLocaleDateString("en-US", {
                            dateStyle: "medium",
                          })}
                        </div>
                        {isExpired && (
                          <span className="text-[10px] text-[#b93226]">Expired</span>
                        )}
                      </td>

                      <td className="p-4">
                        <span
                          className={`font-mono px-2 py-0.5 rounded-sm text-[10px] font-semibold uppercase border ${
                            c.isActive && !isExpired
                              ? "bg-[#ebf5ef] text-[#1b6b46] border-[#c3e3d1]"
                              : "bg-studio-subtle text-studio-ink-muted border-studio-border"
                          }`}
                        >
                          {c.isActive && !isExpired ? "Active" : "Disabled"}
                        </span>
                      </td>

                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {hasRole(["SUPER_ADMIN", "MANAGER"]) && (
                            <button
                              onClick={() => handleToggle(c.id, c.isActive)}
                              disabled={togglingId === c.id}
                              className={`p-1.5 rounded-md border transition-colors ${
                                c.isActive
                                  ? "text-[#1b6b46] border-[#c3e3d1] bg-[#ebf5ef]/50 hover:bg-[#ebf5ef]"
                                  : "text-studio-ink-muted border-studio-border hover:text-studio-ink"
                              }`}
                              title={c.isActive ? "Deactivate" : "Activate"}
                            >
                              <Power className="h-3.5 w-3.5" />
                            </button>
                          )}

                          {hasRole(["SUPER_ADMIN", "MANAGER"]) && (
                            deleteConfirmId === c.id ? (
                              <div className="flex items-center gap-1.5">
                                <button
                                  onClick={() => handleDelete(c.id)}
                                  className="px-2 py-1 rounded bg-[#b93226] text-white font-medium text-[11px]"
                                >
                                  Confirm
                                </button>
                                <button
                                  onClick={() => setDeleteConfirmId(null)}
                                  className="px-2 py-1 rounded bg-studio-subtle text-studio-ink-secondary text-[11px]"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => setDeleteConfirmId(c.id)}
                                className="p-1.5 rounded-md text-studio-ink-muted hover:text-[#b93226] hover:bg-[#fceeeb] transition-colors"
                                title="Delete coupon"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-studio-ink/40 backdrop-blur-[2px] animate-fade-in">
          <div className="w-full max-w-lg bg-white border border-studio-border rounded-lg p-6 shadow-studio-lg space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-studio-border">
              <div className="flex items-center gap-2">
                <Tag className="h-4 w-4 text-studio-ink" />
                <h3 className="font-display text-base font-semibold text-studio-ink">
                  Create Coupon
                </h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-md text-studio-ink-secondary hover:text-studio-ink hover:bg-studio-subtle"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {errorMessage && (
              <div className="p-3 rounded-md bg-[#fceeeb] border border-[#f0c6c1] text-[#b93226] text-xs flex items-center gap-2">
                <AlertCircle className="h-4 w-4 flex-shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleCreateCoupon} className="space-y-4 text-xs">
              <div>
                <label className="block font-mono text-[10px] font-medium text-studio-ink-muted uppercase tracking-wider mb-1">
                  Code *
                </label>
                <input
                  type="text"
                  placeholder="SPRING15"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  className="w-full bg-studio-canvas border border-studio-border-strong rounded-md px-3 py-2 text-studio-ink font-mono font-semibold tracking-wider placeholder-studio-ink-muted focus:outline-none focus:border-studio-ink"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-[10px] font-medium text-studio-ink-muted uppercase tracking-wider mb-1">
                    Type
                  </label>
                  <div className="grid grid-cols-2 gap-1 p-1 bg-studio-subtle rounded-md border border-studio-border">
                    <button
                      type="button"
                      onClick={() => setDiscountType("PERCENT")}
                      className={`py-1.5 rounded font-medium flex items-center justify-center gap-1 transition-colors ${
                        discountType === "PERCENT"
                          ? "bg-white text-studio-ink shadow-studio-xs"
                          : "text-studio-ink-secondary hover:text-studio-ink"
                      }`}
                    >
                      <Percent className="h-3 w-3" />
                      <span>%</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDiscountType("AMOUNT")}
                      className={`py-1.5 rounded font-medium flex items-center justify-center gap-1 transition-colors ${
                        discountType === "AMOUNT"
                          ? "bg-white text-studio-ink shadow-studio-xs"
                          : "text-studio-ink-secondary hover:text-studio-ink"
                      }`}
                    >
                      <DollarSign className="h-3 w-3" />
                      <span>$</span>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-[10px] font-medium text-studio-ink-muted uppercase tracking-wider mb-1">
                    Value *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder={discountType === "PERCENT" ? "15" : "25.00"}
                    value={discountValue}
                    onChange={(e) => setDiscountValue(e.target.value)}
                    className="w-full bg-studio-canvas border border-studio-border-strong rounded-md px-3 py-2 text-studio-ink font-mono focus:outline-none focus:border-studio-ink"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-[10px] font-medium text-studio-ink-muted uppercase tracking-wider mb-1">
                    Min Spend ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="Optional"
                    value={minSpend}
                    onChange={(e) => setMinSpend(e.target.value)}
                    className="w-full bg-studio-canvas border border-studio-border-strong rounded-md px-3 py-2 text-studio-ink font-mono focus:outline-none focus:border-studio-ink"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[10px] font-medium text-studio-ink-muted uppercase tracking-wider mb-1">
                    Max Uses
                  </label>
                  <input
                    type="number"
                    placeholder="100"
                    value={maxUses}
                    onChange={(e) => setMaxUses(e.target.value)}
                    className="w-full bg-studio-canvas border border-studio-border-strong rounded-md px-3 py-2 text-studio-ink font-mono focus:outline-none focus:border-studio-ink"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-[10px] font-medium text-studio-ink-muted uppercase tracking-wider mb-1">
                  Expiration *
                </label>
                <input
                  type="datetime-local"
                  value={validUntil}
                  onChange={(e) => setValidUntil(e.target.value)}
                  className="w-full bg-studio-canvas border border-studio-border-strong rounded-md px-3 py-2 text-studio-ink focus:outline-none focus:border-studio-ink"
                  required
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="default"
                  size="sm"
                  disabled={isCreating}
                >
                  {isCreating ? "Creating..." : "Publish Coupon"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
