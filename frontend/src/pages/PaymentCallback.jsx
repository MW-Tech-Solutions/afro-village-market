import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../api/client';

export default function PaymentCallback() {
  const [params] = useSearchParams();
  const [state, setState] = useState('Verifying payment...');
  const [orderId, setOrderId] = useState('');
  const [paid, setPaid] = useState(false);

  useEffect(() => {
    const reference = params.get('reference') || params.get('trxref');
    if (!reference) {
      setState('No payment reference found.');
      return;
    }
    api.get(`/payments/verify?reference=${reference}`)
      .then(({ data }) => {
        const payment = data.data.payment;
        setPaid(Boolean(payment.paid));
        setOrderId(payment.order_id || '');
        setState(payment.paid ? 'Payment successful. Your shipment tracking is ready.' : 'Payment was not successful.');
      })
      .catch(() => setState('Payment verification failed.'));
  }, [params]);

  return (
    <section className="container section narrow">
      <div className="panel center">
        <h1>Payment Status</h1>
        <p>{state}</p>
        {paid && orderId ? (
          <Link className="primary" to={`/track?order=${orderId}`}>Track Shipment</Link>
        ) : (
          <Link className="primary" to="/dashboard">View Orders</Link>
        )}
      </div>
    </section>
  );
}
