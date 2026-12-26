"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Search, X, ArrowRight, Loader2 } from "lucide-react";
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

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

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
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 md:pt-24 px-4 bg-studio-ink/40 backdrop-blur-[2px] animate-fade-in">
      <div
        className="relative w-full max-w-2xl rounded-lg bg-white border border-studio-border shadow-studio-lg overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <form
          onSubmit={handleSubmit}
          className="flex items-center px-4 py-3.5 border-b border-studio-border bg-studio-canvas"
        >
          <Search className="h-4 w-4 text-studio-ink-muted mr-3 flex-shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search phones, laptops, audio, keyboards..."
            className="w-full bg-transparent text-studio-ink placeholder-studio-ink-muted focus:outline-none text-sm"
          />
          {isLoading && (
            <Loader2 className="h-4 w-4 animate-spin text-studio-ink-muted mr-2 flex-shrink-0" />
          )}
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="text-studio-ink-muted hover:text-studio-ink p-1"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="ml-2 font-mono text-[10px] text-studio-ink-muted border border-studio-border bg-white rounded px-1.5 py-0.5 hover:text-studio-ink"
          >
            ESC
          </button>
        </form>

        <div className="max-h-[60vh] overflow-y-auto p-4 space-y-4">
          {suggestions.length > 0 && (
            <div>
              <div className="font-mono text-[10px] font-semibold text-studio-ink-muted uppercase tracking-wider mb-2">
                Quick Matches
              </div>
              <div className="flex flex-wrap gap-2">
                {suggestions.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => handleSelectProduct(s.slug)}
                    className="flex items-center gap-2 text-xs bg-studio-canvas hover:bg-studio-subtle text-studio-ink border border-studio-border rounded-md px-2.5 py-1.5 transition-colors"
                  >
                    <span>{s.title}</span>
                    <span className="font-mono text-studio-ink-secondary tabular-nums">
                      {formatPrice(s.basePrice)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.length > 0 ? (
            <div className="space-y-1">
              <div className="font-mono text-[10px] font-semibold text-studio-ink-muted uppercase tracking-wider mb-2">
                Products ({results.length})
              </div>
              {results.map((p) => (
                <div
                  key={p.id}
                  onClick={() => handleSelectProduct(p.slug)}
                  className="flex items-center justify-between p-2.5 rounded-md hover:bg-studio-canvas cursor-pointer transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <div className="relative h-12 w-12 rounded bg-studio-subtle border border-studio-border overflow-hidden flex-shrink-0">
                      {p.thumbnail ? (
                        <Image
                          src={p.thumbnail}
                          alt={p.title}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center text-studio-ink-muted">
                          <Search className="h-4 w-4" />
                        </div>
                      )}
                    </div>
                    <div>
                      <div className="text-sm font-medium text-studio-ink group-hover:text-studio-signal transition-colors">
                        {p.title}
                      </div>
                      <div className="text-xs text-studio-ink-muted">
                        {p.brandName} · {p.categoryName}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm font-semibold text-studio-ink tabular-nums">
                      {formatPrice(p.basePrice)}
                    </span>
                    <ArrowRight className="h-4 w-4 text-studio-ink-muted group-hover:text-studio-ink transition-transform group-hover:translate-x-0.5" />
                  </div>
                </div>
              ))}

              <div className="pt-3 border-t border-studio-border text-center">
                <Link
                  href={`/products?search=${encodeURIComponent(query)}`}
                  onClick={onClose}
                  className="text-xs text-studio-ink hover:text-studio-signal font-medium inline-flex items-center"
                >
                  See all results for &quot;{query}&quot;
                  <ArrowRight className="ml-1 h-3 w-3" />
                </Link>
              </div>
            </div>
          ) : query.trim() && !isLoading ? (
            <div className="py-8 text-center text-studio-ink-secondary">
              <p className="text-sm font-medium text-studio-ink">
                No products found for &quot;{query}&quot;
              </p>
              <p className="text-xs text-studio-ink-muted mt-1">
                Try searching by brand (Apple, Sony, Keychron, Nothing) or category.
              </p>
            </div>
          ) : !query.trim() ? (
            <div className="py-6 text-center text-studio-ink-muted text-xs">
              Search by model name, brand, or hardware category.
            </div>
          ) : null}
        </div>
      </div>
      <div className="fixed inset-0 -z-10" onClick={onClose} />
    </div>
  );
}
