const CART_KEY = 'afro_cart';
const STORAGE_CONSENT_KEY = 'afro_storage_consent';

export const CART_STORAGE_CHANGED = 'afro-cart-storage-changed';

const safeParse = (value, fallback) => {
  try {
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

export const getStoragePreference = () => localStorage.getItem(STORAGE_CONSENT_KEY) || 'pending';

export const readCart = () => {
  const sessionCart = safeParse(sessionStorage.getItem(CART_KEY), null);
  if (Array.isArray(sessionCart)) return sessionCart;

  const localCart = safeParse(localStorage.getItem(CART_KEY), []);
  return Array.isArray(localCart) ? localCart : [];
};

export const writeCart = (items) => {
  sessionStorage.setItem(CART_KEY, JSON.stringify(items));

  if (getStoragePreference() === 'accepted') {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    return;
  }

  localStorage.removeItem(CART_KEY);
};

export const setStoragePreference = (preference, items = readCart()) => {
  localStorage.setItem(STORAGE_CONSENT_KEY, preference);

  if (preference === 'accepted') {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  } else {
    localStorage.removeItem(CART_KEY);
  }

  sessionStorage.setItem(CART_KEY, JSON.stringify(items));
  window.dispatchEvent(new CustomEvent(CART_STORAGE_CHANGED, { detail: { preference } }));
};
