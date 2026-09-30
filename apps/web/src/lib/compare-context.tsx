"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export interface CompareItem {
  id: string;
  slug: string;
  title: string;
  imageUrl?: string | null;
  price: number;
}

interface CompareContextValue {
  items: CompareItem[];
  addToCompare: (product: CompareItem) => boolean;
  removeFromCompare: (idOrSlug: string) => void;
  clearCompare: () => void;
  isInCompare: (idOrSlug: string) => boolean;
  count: number;
}

const CompareContext = createContext<CompareContextValue | undefined>(undefined);

export function CompareProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CompareItem[]>([]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("techstore_compare_items");
      if (stored) {
        setItems(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Failed to load compare items", e);
    }
  }, []);

  const saveItems = (newItems: CompareItem[]) => {
    setItems(newItems);
    try {
      localStorage.setItem("techstore_compare_items", JSON.stringify(newItems));
    } catch (e) {
      console.error("Failed to save compare items", e);
    }
  };

  const addToCompare = (product: CompareItem): boolean => {
    if (items.some((i) => i.id === product.id || i.slug === product.slug)) {
      return false; // already present
    }
    if (items.length >= 4) {
      alert("You can compare up to 4 products simultaneously.");
      return false;
    }
    saveItems([...items, product]);
    return true;
  };

  const removeFromCompare = (idOrSlug: string) => {
    saveItems(items.filter((i) => i.id !== idOrSlug && i.slug !== idOrSlug));
  };

  const clearCompare = () => {
    saveItems([]);
  };

  const isInCompare = (idOrSlug: string) => {
    return items.some((i) => i.id === idOrSlug || i.slug === idOrSlug);
  };

  return (
    <CompareContext.Provider
      value={{
        items,
        addToCompare,
        removeFromCompare,
        clearCompare,
        isInCompare,
        count: items.length,
      }}
    >
      {children}
    </CompareContext.Provider>
  );
}

export function useCompare() {
  const context = useContext(CompareContext);
  if (!context) {
    throw new Error("useCompare must be used within a CompareProvider");
  }
  return context;
}
