import { Link } from 'react-router-dom';
import { ChevronRight, Package } from 'lucide-react';
import { useLoad } from '../hooks/useLoad';
import { api } from '../lib/api';
import { formatDateTime, formatPrice, orderNumber, PAYMENT_LABELS } from '../lib/format';
import { OrderSummary } from '../types';
import { Empty, LoadError, Page, PageSkeleton } from './store/Feedback';
import { StatusTag } from './store/OrderSummary';

/** The shopper's own orders, newest first. */
export function OrdersPage() {
  const { data: orders, error, reload } = useLoad<OrderSummary[]>(
    () => api('/orders/mine').then((data) => data.orders),
    []
  );

  if (error) return <Page><LoadError message={error} onRetry={reload} /></Page>;
  if (!orders) return <Page narrow><PageSkeleton heights={[90, 90, 90]} /></Page>;

  return (
    <Page narrow>
      <header style={{ marginBottom: 28 }}>
        <h1 className="rg-h1">My orders</h1>
        {orders.length > 0 && (
          <p className="rg-muted" style={{ margin: '6px 0 0' }}>
            {orders.length} {orders.length === 1 ? 'order' : 'orders'} so far
          </p>
        )}
      </header>
      {orders.length === 0 ? (
        <div className="rg-card">
          <Empty icon={Package} title="No orders yet" text="Orders you place will show up here.">
            <Link to="/products" className="rg-btn rg-btn--primary rg-btn--lg">Start shopping</Link>
          </Empty>
        </div>
      ) : (
        <ul className="rg-order-list">
          {orders.map((order) => (
            <li key={order.id}>
              <Link to={`/order-receipt/${order.id}`} className="rg-card rg-order-row">
                <div>
                  <strong>{orderNumber(order.id)}</strong>
                  <span className="rg-muted rg-small">
                    {formatDateTime(order.date)} · {order.item_count} {order.item_count === 1 ? 'item' : 'items'} · {PAYMENT_LABELS[order.payment_method]}
                  </span>
                </div>
                <StatusTag status={order.status} />
                <strong className="rg-order-total">{formatPrice(order.total_amount)}</strong>
                <ChevronRight aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Page>
  );
}
