import { X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { money } from '../utils/format';
import { mediaUrl } from '../utils/media';

export default function CartDrawer() {
  const cart = useCart();
  return (
    <>
      <div className={`drawer-backdrop ${cart.open ? 'show' : ''}`} onClick={() => cart.setOpen(false)} />
      <aside className={`cart-drawer ${cart.open ? 'show' : ''}`} aria-hidden={!cart.open}>
        <div className="drawer-head">
          <h2>Your Cart</h2>
          <button className="icon-btn" onClick={() => cart.setOpen(false)} aria-label="Close cart"><X /></button>
        </div>
        <div className="drawer-items">
          {cart.items.length === 0 && <p className="muted">Your cart is waiting for its first village find.</p>}
          {cart.items.map((item) => (
            <div className="drawer-item" key={item.id}>
              <img src={mediaUrl(item.image_url)} alt={item.name} />
              <div>
                <strong>{item.name}</strong>
                <span>{money(item.price)}</span>
                <input type="number" min="1" value={item.quantity} onChange={(e) => cart.update(item.id, Number(e.target.value))} />
              </div>
              <button onClick={() => cart.remove(item.id)}>Remove</button>
            </div>
          ))}
        </div>
        <div className="drawer-foot">
          <div><span>Subtotal</span><strong>{money(cart.subtotal)}</strong></div>
          <Link className="primary full" to="/checkout" onClick={() => cart.setOpen(false)}>Checkout</Link>
        </div>
      </aside>
    </>
  );
}
