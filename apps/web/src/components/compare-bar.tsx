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
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 max-w-2xl w-[92%] animate-fade-in">
      <div className="flex items-center justify-between p-3 px-4 rounded-2xl bg-void-900/90 border border-primary-500/30 backdrop-blur-xl shadow-2xl shadow-primary-950/60 text-white">
        <div className="flex items-center space-x-3">
          <div className="h-9 w-9 rounded-xl bg-primary-600/20 border border-primary-500/30 flex items-center justify-center text-primary-400">
            <SlidersHorizontal className="h-4 w-4" />
          </div>
          <div>
            <div className="text-xs font-bold text-white flex items-center gap-1.5">
              Compare Products
              <span className="px-1.5 py-0.2 rounded-full bg-primary-500/20 text-primary-300 text-[10px] font-mono">
                {count}/4
              </span>
            </div>
            <div className="text-[11px] text-neutral-400 hidden sm:block">
              Side-by-side hardware specifications
            </div>
          </div>
        </div>

        {/* Thumbnail Pills */}
        <div className="flex items-center space-x-2">
          {items.map((item) => (
            <div
              key={item.id}
              className="relative h-10 w-10 rounded-lg bg-void-800 border border-white/10 overflow-hidden group flex-shrink-0"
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
                <div className="h-full w-full flex items-center justify-center text-[10px] text-neutral-400 font-bold">
                  {item.title.substring(0, 2)}
                </div>
              )}
              <button
                onClick={() => removeFromCompare(item.id)}
                className="absolute inset-0 bg-void-950/80 text-rose-400 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="flex items-center space-x-2">
          <button
            onClick={clearCompare}
            className="text-xs text-neutral-400 hover:text-white px-2 py-1 transition-colors"
          >
            Clear
          </button>
          <Link href="/compare">
            <Button variant="glow" size="sm" className="group text-xs py-1.5 px-3">
              Compare
              <ArrowRight className="ml-1.5 h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
