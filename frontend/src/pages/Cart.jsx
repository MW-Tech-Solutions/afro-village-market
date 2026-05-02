import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { money } from '../utils/format';
import { mediaUrl } from '../utils/media';

export default function Cart() {
  const cart = useCart();
  return (
    <section className="container section narrow">
      <h1>Cart</h1>
      {cart.items.map((item) => (
        <div className="cart-line" key={item.id}>
          <img src={mediaUrl(item.image_url)} alt={item.name} />
          <strong>{item.name}</strong>
          <input type="number" value={item.quantity} min="1" onChange={(e) => cart.update(item.id, Number(e.target.value))} />
          <span>{money(item.price * item.quantity)}</span>
          <button onClick={() => cart.remove(item.id)}>Remove</button>
        </div>
      ))}
      <div className="checkout-summary"><strong>Subtotal</strong><strong>{money(cart.subtotal)}</strong></div>
      <Link className="primary full" to="/checkout">Proceed To Checkout</Link>
    </section>
  );
}
