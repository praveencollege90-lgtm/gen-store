import { createContext, ReactNode, useContext, useEffect, useState } from 'react';

// Saved ("wishlisted") product ids, kept in this browser's localStorage.
// Frontend-only: the API has no wishlist yet.

const STORAGE_KEY = 'rg-wishlist';

interface WishlistContextType {
  ids: string[];
  has: (id: string) => boolean;
  toggle: (id: string) => boolean; // returns true when the item was added
  remove: (id: string) => void;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

function readStored(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<string[]>(readStored);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  }, [ids]);

  const has = (id: string) => ids.includes(id);

  const toggle = (id: string) => {
    const adding = !ids.includes(id);
    setIds((prev) => (adding ? [...prev, id] : prev.filter((x) => x !== id)));
    return adding;
  };

  const remove = (id: string) => setIds((prev) => prev.filter((x) => x !== id));

  return (
    <WishlistContext.Provider value={{ ids, has, toggle, remove }}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) throw new Error('useWishlist must be used within a WishlistProvider');
  return context;
}
