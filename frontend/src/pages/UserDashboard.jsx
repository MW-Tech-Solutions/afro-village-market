import { Package, Power } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { money } from '../utils/format';

export default function UserDashboard() {
  const { user, logout } = useAuth();
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    api.get('/orders').then(({ data }) => setOrders(data.data.orders)).catch(() => setOrders([]));
  }, []);

  return (
    <section className="container section">
      <div className="dashboard-head">
        <div><h1>My Dashboard</h1><p>Welcome {user?.first_name || 'shopper'}</p></div>
        <button className="secondary" onClick={logout}><Power size={17} /> Logout</button>
      </div>
      <div className="table-panel">
        <h2><Package size={20} /> Recent Orders</h2>
        {orders.map((order) => (
          <Link to={`/track?order=${order.id}`} className="order-row" key={order.id}>
            <strong>{order.order_number}</strong><span>{order.status}</span><span>{money(order.total)}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
