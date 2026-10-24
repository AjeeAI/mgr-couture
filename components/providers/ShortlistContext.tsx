"use client";

import React, { createContext, useContext, useState, useMemo, useSyncExternalStore } from "react";
import type { CatalogItem } from "@/lib/types";

interface ShortlistContextType {
  shortlist: CatalogItem[];
  addToShortlist: (item: CatalogItem) => void;
  removeFromShortlist: (id: string) => void;
  toggleShortlist: (item: CatalogItem) => void;
  isInShortlist: (id: string) => boolean;
  clearShortlist: () => void;
  isBagOpen: boolean;
  setIsBagOpen: (open: boolean) => void;
  isConciergeOpen: boolean;
  setIsConciergeOpen: (open: boolean) => void;
}

const ShortlistContext = createContext<ShortlistContextType | undefined>(undefined);

const STORAGE_KEY = "mgr_couture_shortlist";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("mgr_shortlist_update", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("mgr_shortlist_update", callback);
  };
}

function getSnapshot(): string {
  try {
    return localStorage.getItem(STORAGE_KEY) || "[]";
  } catch {
    return "[]";
  }
}

function getServerSnapshot(): string {
  return "[]";
}

export function ShortlistProvider({ children }: { children: React.ReactNode }) {
  const [isBagOpen, setIsBagOpen] = useState(false);
  const [isConciergeOpen, setIsConciergeOpen] = useState(false);

  // Sync with external localStorage store without cascading renders
  const rawShortlist = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const shortlist: CatalogItem[] = useMemo(() => {
    try {
      const parsed = JSON.parse(rawShortlist);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }, [rawShortlist]);

  const setStoredShortlist = (next: CatalogItem[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event("mgr_shortlist_update"));
    } catch (err) {
      console.warn("Could not persist shortlist:", err);
    }
  };

  const addToShortlist = (item: CatalogItem) => {
    if (shortlist.some((p) => p.id === item.id)) return;
    setStoredShortlist([...shortlist, item]);
  };

  const removeFromShortlist = (id: string) => {
    setStoredShortlist(shortlist.filter((item) => item.id !== id));
  };

  const toggleShortlist = (item: CatalogItem) => {
    const exists = shortlist.some((p) => p.id === item.id);
    if (exists) {
      setStoredShortlist(shortlist.filter((p) => p.id !== item.id));
    } else {
      setStoredShortlist([...shortlist, item]);
    }
  };

  const isInShortlist = (id: string) => {
    return shortlist.some((item) => item.id === id);
  };

  const clearShortlist = () => {
    setStoredShortlist([]);
  };

  return (
    <ShortlistContext.Provider
      value={{
        shortlist,
        addToShortlist,
        removeFromShortlist,
        toggleShortlist,
        isInShortlist,
        clearShortlist,
        isBagOpen,
        setIsBagOpen,
        isConciergeOpen,
        setIsConciergeOpen,
      }}
    >
      {children}
    </ShortlistContext.Provider>
  );
}

export function useShortlist() {
  const context = useContext(ShortlistContext);
  if (!context) {
    throw new Error("useShortlist must be used within a ShortlistProvider");
  }
  return context;
}
