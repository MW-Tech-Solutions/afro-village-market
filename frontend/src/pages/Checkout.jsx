import { LogIn } from 'lucide-react';
import { useEffect, useState } from 'react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useAuthDrawer } from '../context/AuthDrawerContext';
import { useCart } from '../context/CartContext';
import { money } from '../utils/format';

export default function Checkout() {
  const cart = useCart();
  const { user } = useAuth();
  const authDrawer = useAuthDrawer();
  const [form, setForm] = useState({ shipping_name: '', shipping_phone: '', shipping_address: '', shipping_city: '', shipping_state: 'Lagos', shipping_country: 'Nigeria' });
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user && cart.items.length > 0) {
      authDrawer.openAuth({ redirectTo: '/checkout' });
    }
  }, [user, cart.items.length]);

  useEffect(() => {
    if (!user) return;
    setForm((current) => ({
      shipping_name: current.shipping_name || `${user.first_name || ''} ${user.last_name || ''}`.trim(),
      shipping_phone: current.shipping_phone || user.phone || '',
      shipping_address: current.shipping_address || user.address_line || '',
      shipping_city: current.shipping_city || user.city || '',
      shipping_state: current.shipping_state || user.state || 'Lagos',
      shipping_country: current.shipping_country || user.country || 'Nigeria',
    }));
  }, [user]);

  const submit = async (event) => {
    event.preventDefault();
    if (cart.items.length === 0) {
      setError('Your cart is empty.');
      return;
    }
    if (!user) {
      setError('Please login or create an account to continue checkout.');
      authDrawer.openAuth({ redirectTo: '/checkout' });
      return;
    }
    try {
      const orderPayload = { ...form, items: cart.items.map((item) => ({ product_id: item.id, quantity: item.quantity })) };
      const orderRes = await api.post('/orders', orderPayload);
      const paymentRes = await api.post('/payments/initialize', { order_id: orderRes.data.data.order.id });
      cart.clear();
      window.location.href = paymentRes.data.data.payment.authorization_url;
    } catch (err) {
      setError(err.response?.data?.message || 'Checkout failed. Please try again.');
    }
  };

  return (
    <section className="container checkout-grid">
      <form className="panel" onSubmit={submit}>
        <h1>Checkout</h1>
        {error && <p className="error">{error}</p>}
        {!user && (
          <div className="checkout-auth-alert">
            <LogIn size={20} />
            <div>
              <strong>Login required</strong>
              <span>Your selected products will stay in your cart while you login or register.</span>
            </div>
            <button type="button" className="primary small" onClick={() => authDrawer.openAuth({ redirectTo: '/checkout' })}>Login</button>
          </div>
        )}
        {Object.keys(form).map((key) => (
          <label key={key}>{key.replaceAll('_', ' ')}<input required value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} /></label>
        ))}
        <button className="primary full">Pay</button>
      </form>
      <aside className="panel summary">
        <h2>Order Summary</h2>
        {cart.items.map((item) => <div key={item.id}><span>{item.name} x {item.quantity}</span><strong>{money(item.price * item.quantity)}</strong></div>)}
        <div><span>Estimated shipping</span><strong>{money(form.shipping_state.toLowerCase() === 'lagos' ? 1800 : 3500)}</strong></div>
        <div className="total"><span>Total</span><strong>{money(cart.subtotal + (form.shipping_state.toLowerCase() === 'lagos' ? 1800 : 3500))}</strong></div>
      </aside>
    </section>
  );
}
