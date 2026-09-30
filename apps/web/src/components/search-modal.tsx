"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Search, X, ArrowRight, Sparkles, Loader2 } from "lucide-react";
import { api } from "../lib/api";
import { formatPrice } from "../lib/utils";

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SearchModal({ isOpen, onClose }: SearchModalProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  // Handle hotkeys (Ctrl+K or Cmd+K to open, Escape to close)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // Debounced search query
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      setIsLoading(true);
      try {
        const [searchRes, suggRes] = await Promise.all([
          api.search.query(query, undefined, undefined, 6),
          api.search.suggestions(query, 4),
        ]);
        setResults(searchRes.hits || []);
        setSuggestions(suggRes || []);
      } catch (err) {
        console.error("Search error:", err);
      } finally {
        setIsLoading(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [query]);

  const handleSelectProduct = (slug: string) => {
    onClose();
    router.push(`/products/${slug}`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onClose();
      router.push(`/products?search=${encodeURIComponent(query.trim())}`);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 md:pt-24 px-4 bg-void-950/80 backdrop-blur-md animate-fade-in">
      <div
        className="relative w-full max-w-2xl rounded-2xl bg-void-900 border border-white/10 shadow-2xl shadow-primary-950/50 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <form
          onSubmit={handleSubmit}
          className="flex items-center px-4 py-3.5 border-b border-white/10 bg-void-850"
        >
          <Search className="h-5 w-5 text-neutral-400 mr-3 flex-shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search phones, laptops, headphones, chips..."
            className="w-full bg-transparent text-white placeholder-neutral-500 focus:outline-none text-base"
          />
          {isLoading && (
            <Loader2 className="h-4 w-4 animate-spin text-primary-400 mr-2 flex-shrink-0" />
          )}
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="text-neutral-400 hover:text-white p-1"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="ml-2 text-xs text-neutral-400 border border-white/10 rounded px-1.5 py-0.5"
          >
            ESC
          </button>
        </form>

        {/* Content Body */}
        <div className="max-h-[60vh] overflow-y-auto p-4 space-y-4">
          {/* Suggestions */}
          {suggestions.length > 0 && (
            <div>
              <div className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2 flex items-center">
                <Sparkles className="h-3 w-3 mr-1 text-primary-400" />
                Instant Suggestions
              </div>
              <div className="flex flex-wrap gap-2">
                {suggestions.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => handleSelectProduct(s.slug)}
                    className="flex items-center space-x-2 text-xs bg-void-800 hover:bg-void-700 text-neutral-200 hover:text-white border border-white/5 rounded-full px-3 py-1.5 transition-colors"
                  >
                    <span>{s.title}</span>
                    <span className="text-primary-400 font-mono">
                      {formatPrice(s.basePrice)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Search Hits */}
          {results.length > 0 ? (
            <div className="space-y-2">
              <div className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1">
                Products ({results.length})
              </div>
              {results.map((p) => (
                <div
                  key={p.id}
                  onClick={() => handleSelectProduct(p.slug)}
                  className="flex items-center justify-between p-2.5 rounded-xl hover:bg-white/5 cursor-pointer transition-colors border border-transparent hover:border-white/5 group"
                >
                  <div className="flex items-center space-x-3">
                    <div className="relative h-12 w-12 rounded-lg bg-void-800 border border-white/5 overflow-hidden flex-shrink-0">
                      {p.thumbnail ? (
                        <Image
                          src={p.thumbnail}
                          alt={p.title}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center text-neutral-600">
                          <Search className="h-5 w-5" />
                        </div>
                      )}
                    </div>
                    <div>
                      <div className="text-sm font-medium text-white group-hover:text-primary-400 transition-colors">
                        {p.title}
                      </div>
                      <div className="text-xs text-neutral-400">
                        {p.brandName} • {p.categoryName}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <span className="text-sm font-semibold text-white font-mono">
                      {formatPrice(p.basePrice)}
                    </span>
                    <ArrowRight className="h-4 w-4 text-neutral-500 group-hover:text-primary-400 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </div>
              ))}

              <div className="pt-2 text-center">
                <Link
                  href={`/products?search=${encodeURIComponent(query)}`}
                  onClick={onClose}
                  className="text-xs text-primary-400 hover:text-primary-300 font-medium inline-flex items-center"
                >
                  View all results for &quot;{query}&quot;
                  <ArrowRight className="ml-1 h-3 w-3" />
                </Link>
              </div>
            </div>
          ) : query.trim() && !isLoading ? (
            <div className="py-8 text-center text-neutral-400">
              <p className="text-sm">No products found matching &quot;{query}&quot;</p>
              <p className="text-xs text-neutral-500 mt-1">
                Try searching for brands like Apple, Nothing, Sony, or categories like Headphones
              </p>
            </div>
          ) : !query.trim() ? (
            <div className="py-6 text-center text-neutral-500 text-xs">
              Type keywords to search flagship hardware with sub-5ms typo tolerance.
            </div>
          ) : null}
        </div>
      </div>
      <div className="fixed inset-0 -z-10" onClick={onClose} />
    </div>
  );
}
