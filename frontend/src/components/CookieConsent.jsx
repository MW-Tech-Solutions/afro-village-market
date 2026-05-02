import { ShieldCheck, X } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function CookieConsent() {
  const cart = useCart();

  if (cart.storagePreference !== 'pending') return null;

  return (
    <section className="cookie-consent" aria-label="Storage consent">
      <div>
        <ShieldCheck size={21} />
        <p>
          We use browser storage to keep your cart available while you login, register, and checkout.
        </p>
      </div>
      <div className="cookie-actions">
        <button type="button" className="outline small" onClick={cart.rejectStorage}>
          <X size={16} /> Reject
        </button>
        <button type="button" className="primary small" onClick={cart.acceptStorage}>
          Allow
        </button>
      </div>
    </section>
  );
}
