import { MapPin, PackageCheck, Search, Truck } from 'lucide-react';
import { useEffect, useState } from 'react';
import api from '../api/client';
import { money } from '../utils/format';

export default function OrderTracking() {
  const [id, setId] = useState(new URLSearchParams(location.search).get('order') || '');
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');

  const track = async (event) => {
    event?.preventDefault();
    try {
      const { data } = await api.get(`/orders/${id}`);
      setOrder(data.data.order);
      setError('');
    } catch {
      setError('Order not found for your account.');
    }
  };

  useEffect(() => {
    if (id) track();
  }, []);

  return (
    <section className="container section narrow">
      <form className="panel" onSubmit={track}>
        <h1>Track Shipment</h1>
        <label>Order ID<input value={id} onChange={(e) => setId(e.target.value)} /></label>
        <button className="primary"><Search size={18} /> Track</button>
      </form>
      {error && <p className="error">{error}</p>}
      {order && (
        <div className="panel tracking">
          <div className="tracking-head">
            <div>
              <span>Order Shipment</span>
              <h2>{order.order_number}</h2>
            </div>
            <strong>{order.status}</strong>
          </div>
          <div className="tracking-summary">
            <p>Total: <strong>{money(order.total)}</strong></p>
            <p>Tracking code: <strong>{order.tracking_code || 'Preparing'}</strong></p>
            <p>Destination: <strong>{order.shipping_city}, {order.shipping_state}</strong></p>
          </div>
          <div className="shipment-list">
            {order.items?.map((item) => (
              <article className="shipment-item" key={item.id}>
                <div className="shipment-icon"><PackageCheck size={21} /></div>
                <div>
                  <h3>{item.product_name}</h3>
                  <p>{item.quantity} item(s) • {money(item.line_total)}</p>
                  <div className="shipment-meta">
                    <span><Truck size={16} /> {item.shipment_status || order.status}</span>
                    <span><MapPin size={16} /> {item.current_location || 'Preparing'}</span>
                  </div>
                  {item.shipment_note && <p className="muted">{item.shipment_note}</p>}
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
