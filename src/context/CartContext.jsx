import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import { trackEvent } from '../utils/analytics.js';

const STORAGE_KEY = 'errandbay_cart_v1';
const CartContext = createContext(null);

function loadInitialCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(loadInitialCart);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors in restricted browsers
    }
  }, [items]);

  const addItem = useCallback((product, quantity = 1) => {
    const qty = Math.max(1, Number(quantity) || 1);
    const maxStock = Number(product.stockQty ?? Infinity);

    setItems((prev) => {
      const existing = prev.find((entry) => entry.id === product.id);
      if (existing) {
        const nextQty = Math.min(maxStock, existing.quantity + qty);
        return prev.map((entry) =>
          entry.id === product.id ? { ...entry, quantity: nextQty } : entry
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          slug: product.slug,
          name: product.name,
          category: product.category,
          priceKes: Number(product.priceKes),
          stockQty: maxStock,
          quantity: Math.min(maxStock, qty),
        },
      ];
    });

    trackEvent('add_to_cart', {
      currency: 'KES',
      value: Number(product.priceKes) * qty,
      items: [
        {
          item_id: product.id,
          item_name: product.name,
          item_category: product.category,
          price: Number(product.priceKes),
          quantity: qty,
        },
      ],
    });

    toast.success(`${product.name} added to cart`);
  }, []);

  const removeItem = useCallback((productId) => {
    setItems((prev) => prev.filter((entry) => entry.id !== productId));
  }, []);

  const updateQuantity = useCallback(
    (productId, quantity) => {
      const nextQty = Number(quantity);
      if (nextQty <= 0) {
        removeItem(productId);
        return;
      }
      setItems((prev) =>
        prev.map((entry) =>
          entry.id === productId
            ? { ...entry, quantity: Math.min(entry.stockQty ?? nextQty, nextQty) }
            : entry
        )
      );
    },
    [removeItem]
  );

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totalCount = useMemo(
    () => items.reduce((sum, entry) => sum + entry.quantity, 0),
    [items]
  );

  const subtotalKes = useMemo(
    () => items.reduce((sum, entry) => sum + entry.priceKes * entry.quantity, 0),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      totalCount,
      subtotalKes,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [items, totalCount, subtotalKes, addItem, updateQuantity, removeItem, clearCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
}