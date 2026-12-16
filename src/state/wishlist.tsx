import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { readJson, writeJson } from './storage';

const KEY = 'wishlist:handles';

type WishlistContext = {
  handles: string[];
  has: (handle: string) => boolean;
  toggle: (handle: string) => void;
};

const Ctx = createContext<WishlistContext | null>(null);

/**
 * Saved on the device for guests. For a signed-in customer the same list is written
 * to a customer metafield through the Customer Account API, so it follows them to a
 * new phone (see docs/architecture.md).
 */
export function WishlistProvider({ children }: { children: ReactNode }) {
  const [handles, setHandles] = useState<string[]>([]);

  useEffect(() => {
    readJson<string[]>(KEY, []).then(setHandles);
  }, []);

  const toggle = useCallback((handle: string) => {
    setHandles((prev) => {
      const next = prev.includes(handle) ? prev.filter((h) => h !== handle) : [handle, ...prev];
      writeJson(KEY, next);
      return next;
    });
  }, []);

  const value = useMemo(() => ({ handles, has: (h: string) => handles.includes(h), toggle }), [handles, toggle]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useWishlist() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useWishlist must be used inside WishlistProvider');
  return ctx;
}
