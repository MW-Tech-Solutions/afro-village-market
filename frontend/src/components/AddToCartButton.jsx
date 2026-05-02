import { Check, ShoppingBag } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useCart } from '../context/CartContext';

export default function AddToCartButton({ product, label = 'Add To Cart', compact = false }) {
  const cart = useCart();
  const timerRef = useRef(null);
  const [added, setAdded] = useState(false);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const addProduct = () => {
    cart.add(product);
    setAdded(true);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setAdded(false), 950);
  };

  return (
    <button
      type="button"
      className={`primary add-cart-button ${compact ? 'small' : ''} ${added ? 'is-added' : ''}`}
      onClick={addProduct}
      aria-live="polite"
    >
      {added ? <Check size={compact ? 17 : 19} /> : <ShoppingBag size={compact ? 17 : 19} />}
      {added ? 'Added to cart' : label}
    </button>
  );
}
