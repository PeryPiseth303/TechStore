"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { SlidersHorizontal, X, ArrowRight } from "lucide-react";
import { useCompare } from "../lib/compare-context";
import { Button } from "@techstore/ui";

export function CompareBar() {
  const { items, removeFromCompare, clearCompare, count } = useCompare();

  if (count === 0) return null;

  return (
    <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 max-w-2xl w-[92%] animate-slide-up">
      <div className="flex items-center justify-between gap-3 p-3 px-4 rounded-lg bg-studio-ink text-studio-canvas border border-[#2c2b28] shadow-studio-lg">
        <div className="flex items-center gap-3">
          <SlidersHorizontal className="h-4 w-4 text-studio-signal flex-shrink-0" />
          <div>
            <div className="text-xs font-semibold flex items-center gap-2">
              <span>Compare Specs</span>
              <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-studio-canvas tabular-nums">
                {count}/4
              </span>
            </div>
            <div className="text-[11px] text-[#a5a299] hidden sm:block">
              Side-by-side specification table
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {items.map((item) => (
            <div
              key={item.id}
              className="relative h-9 w-9 rounded bg-white/10 border border-white/15 overflow-hidden group flex-shrink-0"
              title={item.title}
            >
              {item.imageUrl ? (
                <Image
                  src={item.imageUrl}
                  alt={item.title}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="h-full w-full flex items-center justify-center text-[10px] font-mono">
                  {item.title.substring(0, 2)}
                </div>
              )}
              <button
                onClick={() => removeFromCompare(item.id)}
                className="absolute inset-0 bg-studio-ink/85 text-white opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"
                aria-label={`Remove ${item.title}`}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={clearCompare}
            className="text-xs text-[#a5a299] hover:text-white px-2 py-1 transition-colors"
          >
            Clear
          </button>
          <Link href="/compare">
            <Button
              size="sm"
              className="bg-studio-canvas text-studio-ink hover:bg-white text-xs h-8 px-3"
            >
              Compare
              <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
