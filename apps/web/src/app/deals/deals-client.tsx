"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Clock, Copy, Check, Tag, Percent } from "lucide-react";

interface DealsHeaderProps {
  activeFilter: string;
}

export function DealsHeader({ activeFilter }: DealsHeaderProps) {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState({
    hours: "14",
    minutes: "23",
    seconds: "48",
  });

  useEffect(() => {
    const updateCountdown = () => {
      const now = new Date();
      const endOfDay = new Date();
      endOfDay.setHours(23, 59, 59, 999);

      const diff = Math.max(0, endOfDay.getTime() - now.getTime());
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeLeft({
        hours: String(hours).padStart(2, "0"),
        minutes: String(minutes).padStart(2, "0"),
        seconds: String(seconds).padStart(2, "0"),
      });
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2200);
  };

  const filterTabs = [
    { label: "All Offers", value: "all" },
    { label: "Under $500", value: "under500" },
    { label: "Flagships", value: "flagships" },
    { label: "Top Rated (4.8+)", value: "top-rated" },
  ];

  return (
    <div className="space-y-6">
      {/* Clean Editorial Offer Banner */}
      <div className="rounded-lg bg-white border border-studio-border p-6 sm:p-10">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-4 max-w-2xl">
            <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-studio-signal font-semibold">
              <span className="h-1.5 w-1.5 rounded-full bg-studio-signal" />
              <span>Limited Inventory Pricing</span>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-bold text-studio-ink tracking-[-0.03em] leading-[1.06]">
              Seasonal Hardware Offers
            </h1>

            <p className="text-sm text-studio-ink-secondary max-w-xl leading-relaxed">
              Manufacturer-authorized discounts on current-generation stock. Apply an additional voucher code in your bag at checkout.
            </p>

            {/* Voucher Codes */}
            <div className="pt-1 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => handleCopyCode("TECH10")}
                className="group inline-flex items-center gap-2 px-3 py-2 rounded-md bg-studio-canvas border border-studio-border-strong hover:border-studio-ink text-xs transition-colors"
                title="Copy voucher code"
              >
                <Tag className="h-3.5 w-3.5 text-studio-signal" />
                <span className="font-mono font-semibold text-studio-ink">TECH10</span>
                <span className="text-studio-ink-muted">10% off</span>
                {copiedCode === "TECH10" ? (
                  <Check className="h-3.5 w-3.5 text-[#1b6b46]" />
                ) : (
                  <Copy className="h-3.5 w-3.5 text-studio-ink-muted group-hover:text-studio-ink" />
                )}
              </button>

              <button
                type="button"
                onClick={() => handleCopyCode("SUPER20")}
                className="group inline-flex items-center gap-2 px-3 py-2 rounded-md bg-studio-canvas border border-studio-border-strong hover:border-studio-ink text-xs transition-colors"
                title="Copy voucher code"
              >
                <Percent className="h-3.5 w-3.5 text-studio-ink" />
                <span className="font-mono font-semibold text-studio-ink">SUPER20</span>
                <span className="text-studio-ink-muted">$20 off $150+</span>
                {copiedCode === "SUPER20" ? (
                  <Check className="h-3.5 w-3.5 text-[#1b6b46]" />
                ) : (
                  <Copy className="h-3.5 w-3.5 text-studio-ink-muted group-hover:text-studio-ink" />
                )}
              </button>
            </div>
          </div>

          {/* Industrial Flip-Style Digital Timer */}
          <div className="flex-shrink-0 bg-studio-canvas border border-studio-border p-5 rounded-lg space-y-2.5 text-center">
            <div className="flex items-center justify-center gap-1.5 font-mono text-[10px] text-studio-ink-muted uppercase tracking-wider">
              <Clock className="h-3.5 w-3.5 text-studio-signal" />
              <span>Daily Pricing Window</span>
            </div>

            <div className="flex items-center justify-center gap-2 font-mono text-2xl sm:text-3xl font-semibold text-studio-ink tabular-nums">
              <div className="px-3 py-2 rounded-md bg-white border border-studio-border min-w-[58px]">
                {timeLeft.hours}
                <div className="text-[9px] uppercase tracking-wider text-studio-ink-muted font-sans font-normal mt-0.5">
                  Hrs
                </div>
              </div>
              <span className="text-studio-ink-muted">:</span>
              <div className="px-3 py-2 rounded-md bg-white border border-studio-border min-w-[58px]">
                {timeLeft.minutes}
                <div className="text-[9px] uppercase tracking-wider text-studio-ink-muted font-sans font-normal mt-0.5">
                  Min
                </div>
              </div>
              <span className="text-studio-ink-muted">:</span>
              <div className="px-3 py-2 rounded-md bg-white border border-studio-border min-w-[58px] text-studio-signal">
                {timeLeft.seconds}
                <div className="text-[9px] uppercase tracking-wider text-studio-ink-muted font-sans font-normal mt-0.5">
                  Sec
                </div>
              </div>
            </div>

            <p className="text-[11px] text-studio-ink-muted">
              Valid while current stock lasts
            </p>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {filterTabs.map((tab) => {
          const isSelected = activeFilter === tab.value;
          return (
            <Link
              key={tab.value}
              href={tab.value === "all" ? "/deals" : `/deals?filter=${tab.value}`}
              className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors border ${
                isSelected
                  ? "bg-studio-ink text-studio-canvas border-studio-ink"
                  : "bg-white text-studio-ink-secondary border-studio-border hover:border-studio-border-strong hover:text-studio-ink"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
