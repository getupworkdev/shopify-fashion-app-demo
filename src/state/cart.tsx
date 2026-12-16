import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import * as api from '@/lib/shopify/api';
import type { Cart } from '@/lib/shopify/types';
import { readJson, writeJson } from './storage';

const CART_ID_KEY = 'cart:id';

type CartContext = {
  cart: Cart | null;
  ready: boolean;
  busy: boolean;
  error: string | null;
  /** Bumps on every successful add, so the bag icon can animate. */
  addedTick: number;
  add: (variantId: string, quantity?: number) => Promise<boolean>;
  setQuantity: (lineId: string, quantity: number) => Promise<void>;
  remove: (lineId: string) => Promise<void>;
  applyCode: (code: string) => Promise<boolean>;
  removeCodes: () => Promise<void>;
  clearError: () => void;
};

const Ctx = createContext<CartContext | null>(null);

/**
 * The bag is Shopify's cart: only its id is kept on the phone. Every change goes
 * through the Cart API and the screen shows what Shopify returns, so prices,
 * stock limits and discount codes are always Shopify's answer, never the app's guess.
 */
export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<Cart | null>(null);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [addedTick, setAddedTick] = useState(0);
  const queue = useRef(Promise.resolve());

  useEffect(() => {
    (async () => {
      const id = await readJson<string | null>(CART_ID_KEY, null);
      if (id) {
        try {
          const existing = await api.getCart(id);
          if (existing) setCart(existing);
          else await writeJson(CART_ID_KEY, null); // expired or already checked out
        } catch {
          // Offline at launch: the bag reloads on the next change.
        }
      }
      setReady(true);
    })();
  }, []);

  /** Changes run one after another, so two quick taps can't race each other. */
  const run = useCallback(<T,>(task: () => Promise<T>): Promise<T> => {
    const next = queue.current.then(async () => {
      setBusy(true);
      setError(null);
      try {
        return await task();
      } finally {
        setBusy(false);
      }
    });
    queue.current = next.then(
      () => undefined,
      () => undefined,
    );
    return next;
  }, []);

  const save = useCallback(async (next: Cart) => {
    setCart(next);
    await writeJson(CART_ID_KEY, next.id);
  }, []);

  const cartRef = useRef(cart);
  cartRef.current = cart;

  const add = useCallback(
    (variantId: string, quantity = 1) =>
      run(async () => {
        try {
          const current = cartRef.current;
          const next = current ? await api.addLine(current.id, variantId, quantity) : await api.createCart(variantId, quantity);
          await save(next);
          setAddedTick((t) => t + 1);
          return true;
        } catch (e) {
          setError(e instanceof Error ? e.message : 'Could not add to bag');
          return false;
        }
      }),
    [run, save],
  );

  const setQuantity = useCallback(
    (lineId: string, quantity: number) =>
      run(async () => {
        const current = cartRef.current;
        if (!current) return;
        try {
          await save(quantity <= 0 ? await api.removeLine(current.id, lineId) : await api.updateLine(current.id, lineId, quantity));
        } catch (e) {
          setError(e instanceof Error ? e.message : 'Could not update the bag');
        }
      }),
    [run, save],
  );

  const remove = useCallback((lineId: string) => setQuantity(lineId, 0), [setQuantity]);

  const applyCode = useCallback(
    (code: string) =>
      run(async () => {
        const current = cartRef.current;
        if (!current || !code.trim()) return false;
        try {
          const codes = [...new Set([...current.discountCodes.map((d) => d.code), code.trim().toUpperCase()])];
          const next = await api.setDiscountCodes(current.id, codes);
          await save(next);
          const applied = next.discountCodes.find((d) => d.code.toUpperCase() === code.trim().toUpperCase());
          if (!applied?.applicable) setError(`${code.trim().toUpperCase()} can't be applied to this bag`);
          return !!applied?.applicable;
        } catch (e) {
          setError(e instanceof Error ? e.message : 'Could not apply the code');
          return false;
        }
      }),
    [run, save],
  );

  const removeCodes = useCallback(
    () =>
      run(async () => {
        const current = cartRef.current;
        if (!current) return;
        await save(await api.setDiscountCodes(current.id, []));
      }),
    [run, save],
  );

  const value = useMemo(
    () => ({ cart, ready, busy, error, addedTick, add, setQuantity, remove, applyCode, removeCodes, clearError: () => setError(null) }),
    [cart, ready, busy, error, addedTick, add, setQuantity, remove, applyCode, removeCodes],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
