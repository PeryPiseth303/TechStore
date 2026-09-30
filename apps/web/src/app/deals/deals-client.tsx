"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Flame,
  Clock,
  Sparkles,
  Copy,
  Check,
  Tag,
  Percent,
} from "lucide-react";

interface DealsHeaderProps {
  activeFilter: string;
}

export function DealsHeader({ activeFilter }: DealsHeaderProps) {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Dynamic countdown timer targeting tonight midnight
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
    setTimeout(() => setCopiedCode(null), 2500);
  };

  const filterTabs = [
    { label: "All Deals", value: "all" },
    { label: "Under $500", value: "under500" },
    { label: "Flagships", value: "flagships" },
    { label: "Top Rated (4.8★+)", value: "top-rated" },
  ];

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="rounded-3xl bg-gradient-to-br from-rose-950/80 via-void-900 to-primary-950/70 border border-rose-500/20 p-6 sm:p-10 relative overflow-hidden shadow-2xl">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-rose-500/15 blur-3xl" />
        <div className="pointer-events-none absolute left-1/3 -bottom-10 h-48 w-48 rounded-full bg-primary-600/15 blur-3xl" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs font-bold uppercase tracking-wider">
              <Flame className="h-3.5 w-3.5 text-rose-400 animate-pulse" />
              <span>Flash Hardware Drop & Promo Codes</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight font-display">
              Unrivaled Tech. <br className="hidden sm:inline" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-400 via-primary-300 to-accent-cyan">
                Uncompromising Discounts.
              </span>
            </h1>

            <p className="text-xs sm:text-sm text-neutral-300 max-w-xl">
              Limited-quantity hardware allocations discounted directly from certified manufacturers. Stack with our site-wide promotional codes at checkout.
            </p>

            {/* Coupons Strip */}
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <div
                onClick={() => handleCopyCode("TECH10")}
                className="group cursor-pointer inline-flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-void-900/90 border border-rose-500/30 hover:border-rose-400 text-xs transition-all hover:scale-105"
                title="Click to copy coupon code"
              >
                <Tag className="h-3.5 w-3.5 text-rose-400" />
                <span className="font-mono font-bold text-white">TECH10</span>
                <span className="text-neutral-400 text-[11px]">(10% Off)</span>
                {copiedCode === "TECH10" ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5 text-neutral-500 group-hover:text-rose-400 transition-colors" />
                )}
              </div>

              <div
                onClick={() => handleCopyCode("SUPER20")}
                className="group cursor-pointer inline-flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-void-900/90 border border-primary-500/30 hover:border-primary-400 text-xs transition-all hover:scale-105"
                title="Click to copy coupon code"
              >
                <Percent className="h-3.5 w-3.5 text-primary-400" />
                <span className="font-mono font-bold text-white">SUPER20</span>
                <span className="text-neutral-400 text-[11px]">($20 Off $150+)</span>
                {copiedCode === "SUPER20" ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5 text-neutral-500 group-hover:text-primary-400 transition-colors" />
                )}
              </div>
            </div>
          </div>

          {/* Countdown Clock Card */}
          <div className="flex-shrink-0 bg-void-950/80 border border-white/10 p-5 rounded-2xl backdrop-blur-md space-y-2 text-center shadow-xl">
            <div className="flex items-center justify-center space-x-1.5 text-xs text-rose-400 font-bold uppercase tracking-wider">
              <Clock className="h-3.5 w-3.5" />
              <span>Flash Sale Ends In</span>
            </div>

            <div className="flex items-center justify-center space-x-2 font-mono text-2xl sm:text-3xl font-bold text-white">
              <div className="p-2 rounded-xl bg-void-900 border border-white/10 min-w-[52px]">
                {timeLeft.hours}
                <div className="text-[9px] uppercase tracking-wider text-neutral-400 font-sans font-normal">
                  Hours
                </div>
              </div>
              <span className="text-rose-500">:</span>
              <div className="p-2 rounded-xl bg-void-900 border border-white/10 min-w-[52px]">
                {timeLeft.minutes}
                <div className="text-[9px] uppercase tracking-wider text-neutral-400 font-sans font-normal">
                  Mins
                </div>
              </div>
              <span className="text-rose-500">:</span>
              <div className="p-2 rounded-xl bg-void-900 border border-white/10 min-w-[52px] text-rose-400">
                {timeLeft.seconds}
                <div className="text-[9px] uppercase tracking-wider text-neutral-400 font-sans font-normal">
                  Secs
                </div>
              </div>
            </div>

            <p className="text-[10px] text-neutral-500">
              Guaranteed pricing while inventory lasts
            </p>
          </div>
        </div>
      </div>

      {/* Filter Tabs Bar */}
      <div className="flex flex-wrap items-center gap-2 pb-2 border-b border-white/10">
        <span className="text-xs font-medium text-neutral-400 mr-2 flex items-center gap-1">
          <Sparkles className="h-3.5 w-3.5 text-rose-400" />
          Quick Filters:
        </span>
        {filterTabs.map((tab) => {
          const isSelected = activeFilter === tab.value;
          return (
            <Link
              key={tab.value}
              href={tab.value === "all" ? "/deals" : `/deals?filter=${tab.value}`}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200 ${
                isSelected
                  ? "bg-rose-500 text-white shadow-glow-sm"
                  : "bg-void-900 text-neutral-400 hover:text-white hover:bg-void-850 border border-white/5"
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
