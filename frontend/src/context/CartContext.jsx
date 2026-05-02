import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { CART_STORAGE_CHANGED, getStoragePreference, readCart, setStoragePreference, writeCart } from '../utils/storage';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => readCart());
  const [storagePreference, setStoragePreferenceState] = useState(() => getStoragePreference());
  const [open, setOpen] = useState(false);

  const persist = (next) => {
    setItems(next);
    writeCart(next);
  };

  useEffect(() => {
    const syncPreference = () => {
      setStoragePreferenceState(getStoragePreference());
      writeCart(items);
    };

    window.addEventListener(CART_STORAGE_CHANGED, syncPreference);
    return () => window.removeEventListener(CART_STORAGE_CHANGED, syncPreference);
  }, [items]);

  const add = (product, quantity = 1) => {
    const existing = items.find((item) => item.id === product.id);
    const next = existing
      ? items.map((item) => (item.id === product.id ? { ...item, quantity: item.quantity + quantity } : item))
      : [...items, { ...product, quantity }];
    persist(next);
  };

  const update = (id, quantity) => persist(items.map((item) => (item.id === id ? { ...item, quantity: Math.max(1, quantity) } : item)));
  const remove = (id) => persist(items.filter((item) => item.id !== id));
  const clear = () => persist([]);
  const acceptStorage = () => {
    setStoragePreference('accepted', items);
    setStoragePreferenceState('accepted');
  };
  const rejectStorage = () => {
    setStoragePreference('rejected', items);
    setStoragePreferenceState('rejected');
  };

  const subtotal = items.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  const value = useMemo(
    () => ({ items, subtotal, count, open, setOpen, add, update, remove, clear, storagePreference, acceptStorage, rejectStorage }),
    [items, subtotal, count, open, storagePreference],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
