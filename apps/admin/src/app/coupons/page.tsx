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

  // Create Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Form Fields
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
      setErrorMessage("Please enter a valid coupon code");
      return;
    }

    const numValue = parseFloat(discountValue);
    if (isNaN(numValue) || numValue <= 0) {
      setErrorMessage("Please enter a valid discount value");
      return;
    }

    if (!validUntil) {
      setErrorMessage("Please select an expiration date");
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
      setSuccessMessage(`Coupon '${cleanCode}' created successfully!`);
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
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight font-display">
            Promotions & Coupons
          </h2>
          <p className="text-xs text-neutral-400 mt-1">
            Create promotional voucher codes, configure minimum spend rules, set redemption limits, and monitor usage.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={fetchCoupons}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-void-850 hover:bg-void-800 text-neutral-300 text-xs border border-white/10 transition-colors"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Refresh</span>
          </button>

          {hasRole(["SUPER_ADMIN", "MANAGER"]) && (
            <Button
              variant="glow"
              size="sm"
              onClick={() => {
                setIsModalOpen(true);
                setErrorMessage(null);
              }}
              className="flex items-center space-x-1.5"
            >
              <Plus className="h-4 w-4" />
              <span>Create Coupon</span>
            </Button>
          )}
        </div>
      </div>

      {successMessage && (
        <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center space-x-2">
          <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Coupons Table */}
      <div className="rounded-3xl bg-void-900 border border-white/10 overflow-hidden shadow-2xl">
        {isLoading ? (
          <div className="py-24 text-center space-y-3">
            <Loader2 className="h-8 w-8 animate-spin text-primary-400 mx-auto" />
            <p className="text-xs text-neutral-400">Loading coupons and promotions...</p>
          </div>
        ) : coupons.length === 0 ? (
          <div className="py-20 text-center space-y-3">
            <Tag className="h-10 w-10 mx-auto text-neutral-600" />
            <div className="text-sm font-bold text-white">No coupons active</div>
            <p className="text-xs text-neutral-400">
              Create your first promotional discount voucher to launch promotional campaigns.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 bg-void-850/60 text-neutral-400">
                  <th className="p-4 font-semibold">Coupon Code</th>
                  <th className="p-4 font-semibold">Discount</th>
                  <th className="p-4 font-semibold">Min Spend</th>
                  <th className="p-4 font-semibold">Redemptions</th>
                  <th className="p-4 font-semibold">Expires</th>
                  <th className="p-4 font-semibold">Status</th>
                  <th className="p-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {coupons.map((c) => {
                  const isExpired = new Date(c.validUntil) < new Date();
                  const percentUsed = Math.min(
                    100,
                    Math.round((c.usedCount / (c.maxUses || 100)) * 100),
                  );

                  return (
                    <tr key={c.id} className="hover:bg-white/2 transition-colors">
                      {/* Code */}
                      <td className="p-4">
                        <div className="flex items-center space-x-2">
                          <span className="font-mono font-extrabold text-white text-sm bg-void-850 border border-white/10 px-2.5 py-1 rounded-xl">
                            {c.code}
                          </span>
                          <button
                            onClick={() => handleCopyCode(c.code)}
                            className="p-1 rounded-lg text-neutral-500 hover:text-white hover:bg-white/5 transition-colors"
                            title="Copy Code"
                          >
                            {copiedCode === c.code ? (
                              <Check className="h-3.5 w-3.5 text-emerald-400" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      </td>

                      {/* Discount */}
                      <td className="p-4 font-mono font-bold text-white">
                        {c.discountPercent ? (
                          <span className="text-emerald-400">
                            {c.discountPercent}% OFF
                          </span>
                        ) : c.discountAmount ? (
                          <span className="text-emerald-400">
                            {formatPrice(c.discountAmount)} OFF
                          </span>
                        ) : (
                          "0% OFF"
                        )}
                      </td>

                      {/* Min Spend */}
                      <td className="p-4 font-mono text-neutral-300">
                        {c.minSpend > 0 ? formatPrice(c.minSpend) : "None"}
                      </td>

                      {/* Redemptions */}
                      <td className="p-4">
                        <div className="font-mono text-xs text-white">
                          {c.usedCount} / {c.maxUses}
                        </div>
                        <div className="w-24 h-1.5 rounded-full bg-void-800 overflow-hidden mt-1.5">
                          <div
                            className="h-full bg-primary-500 rounded-full"
                            style={{ width: `${percentUsed}%` }}
                          />
                        </div>
                      </td>

                      {/* Expires */}
                      <td className="p-4">
                        <div
                          className={`font-mono ${
                            isExpired ? "text-rose-400 font-bold" : "text-neutral-300"
                          }`}
                        >
                          {new Date(c.validUntil).toLocaleDateString("en-US", {
                            dateStyle: "medium",
                          })}
                        </div>
                        {isExpired && (
                          <span className="text-[10px] text-rose-400 font-medium">
                            Expired
                          </span>
                        )}
                      </td>

                      {/* Status */}
                      <td className="p-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            c.isActive && !isExpired
                              ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                              : "bg-neutral-800 text-neutral-400 border border-white/5"
                          }`}
                        >
                          {c.isActive && !isExpired ? "Active" : "Disabled"}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end space-x-2">
                          {hasRole(["SUPER_ADMIN", "MANAGER"]) && (
                            <button
                              onClick={() => handleToggle(c.id, c.isActive)}
                              disabled={togglingId === c.id}
                              className={`p-1.5 rounded-lg border transition-colors ${
                                c.isActive
                                  ? "text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/10"
                                  : "text-neutral-500 border-white/10 hover:text-white hover:bg-white/5"
                              }`}
                              title={c.isActive ? "Deactivate" : "Activate"}
                            >
                              <Power className="h-3.5 w-3.5" />
                            </button>
                          )}

                          {hasRole(["SUPER_ADMIN", "MANAGER"]) && (
                            <>
                              {deleteConfirmId === c.id ? (
                                <div className="flex items-center space-x-1.5">
                                  <button
                                    onClick={() => handleDelete(c.id)}
                                    className="px-2 py-1 rounded bg-rose-600 text-white font-bold text-[10px] hover:bg-rose-500"
                                  >
                                    Confirm
                                  </button>
                                  <button
                                    onClick={() => setDeleteConfirmId(null)}
                                    className="px-2 py-1 rounded bg-void-800 text-neutral-400 text-[10px] hover:text-white"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              ) : (
                                <button
                                  onClick={() => setDeleteConfirmId(c.id)}
                                  className="p-1.5 rounded-lg text-neutral-500 hover:text-rose-400 hover:bg-rose-950/20 transition-colors"
                                  title="Delete coupon"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </>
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

      {/* Create Coupon Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-lg bg-void-900 border border-white/10 rounded-3xl p-6 shadow-2xl space-y-5 animate-scale-up">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center space-x-2">
                <Tag className="h-5 w-5 text-primary-400" />
                <h3 className="text-lg font-extrabold text-white">
                  Create Promotional Coupon
                </h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-white/5 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {errorMessage && (
              <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-center space-x-2">
                <AlertCircle className="h-4 w-4 flex-shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleCreateCoupon} className="space-y-4 text-xs">
              <div>
                <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">
                  Coupon Code *
                </label>
                <input
                  type="text"
                  placeholder="e.g. ULTRA2026, SUMMER15"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  className="w-full bg-void-850 border border-white/10 rounded-xl px-3.5 py-2 text-white font-mono font-bold tracking-wider placeholder-neutral-600 focus:outline-none focus:border-primary-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">
                    Discount Type
                  </label>
                  <div className="grid grid-cols-2 gap-1.5 p-1 bg-void-850 rounded-xl border border-white/10">
                    <button
                      type="button"
                      onClick={() => setDiscountType("PERCENT")}
                      className={`py-1.5 rounded-lg font-bold flex items-center justify-center gap-1 transition-colors ${
                        discountType === "PERCENT"
                          ? "bg-primary-500 text-white"
                          : "text-neutral-400 hover:text-white"
                      }`}
                    >
                      <Percent className="h-3 w-3" />
                      <span>%</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDiscountType("AMOUNT")}
                      className={`py-1.5 rounded-lg font-bold flex items-center justify-center gap-1 transition-colors ${
                        discountType === "AMOUNT"
                          ? "bg-primary-500 text-white"
                          : "text-neutral-400 hover:text-white"
                      }`}
                    >
                      <DollarSign className="h-3 w-3" />
                      <span>$</span>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">
                    Discount Value *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder={discountType === "PERCENT" ? "e.g. 15" : "e.g. 50.00"}
                    value={discountValue}
                    onChange={(e) => setDiscountValue(e.target.value)}
                    className="w-full bg-void-850 border border-white/10 rounded-xl px-3 py-2 text-white font-mono focus:outline-none focus:border-primary-500"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">
                    Minimum Spend ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="e.g. 100.00 (optional)"
                    value={minSpend}
                    onChange={(e) => setMinSpend(e.target.value)}
                    className="w-full bg-void-850 border border-white/10 rounded-xl px-3 py-2 text-white font-mono focus:outline-none focus:border-primary-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">
                    Max Redemptions
                  </label>
                  <input
                    type="number"
                    placeholder="e.g. 100"
                    value={maxUses}
                    onChange={(e) => setMaxUses(e.target.value)}
                    className="w-full bg-void-850 border border-white/10 rounded-xl px-3 py-2 text-white font-mono focus:outline-none focus:border-primary-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">
                  Expiration Date & Time *
                </label>
                <input
                  type="datetime-local"
                  value={validUntil}
                  onChange={(e) => setValidUntil(e.target.value)}
                  className="w-full bg-void-850 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-primary-500"
                  required
                />
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <Button
                  type="button"
                  variant="glass"
                  size="sm"
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="glow"
                  size="sm"
                  disabled={isCreating}
                >
                  {isCreating ? (
                    <span className="flex items-center space-x-1.5">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Creating...</span>
                    </span>
                  ) : (
                    "Publish Coupon"
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
