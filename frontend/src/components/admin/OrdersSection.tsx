import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { useLoad } from '../../hooks/useLoad';
import { api, errorMessage } from '../../lib/api';
import { formatDateTime, formatPrice, orderNumber, PAYMENT_LABELS, PAYMENT_STATUS_LABELS } from '../../lib/format';
import { ORDER_STATUSES, OrderStatus, OrderSummary } from '../../types';
import { LoadError, PageSkeleton } from '../store/Feedback';
import { StatusTag } from '../store/OrderSummary';

const PAGE_SIZE = 25;

export function OrdersSection() {
  const [filter, setFilter] = useState<OrderStatus | ''>('');
  const [search, setSearch] = useState('');
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [savingId, setSavingId] = useState<number | null>(null);
  const { data: orders, error, reload } = useLoad<OrderSummary[]>(
    () => api('/orders/admin/all').then((data) => data.orders),
    []
  );

  if (error) return <LoadError message={error} onRetry={reload} />;
  if (!orders) return <PageSkeleton heights={[480]} />;

  const text = search.trim().toLowerCase();
  const matches = orders.filter(
    (o) =>
      (!filter || o.status === filter) &&
      `${orderNumber(o.id)} ${o.customer_name} ${o.email} ${o.phone ?? ''}`.toLowerCase().includes(text)
  );

  const changeStatus = async (order: OrderSummary, status: OrderStatus) => {
    if (
      status === 'Cancelled' &&
      !window.confirm(`Cancel order ${orderNumber(order.id)}? Its items go back into stock. This can't be undone.`)
    )
      return;
    setSavingId(order.id);
    try {
      await api(`/orders/status/${order.id}`, { method: 'PUT', body: { status } });
      toast.success(`${orderNumber(order.id)} is now ${status.toLowerCase()}`);
    } catch (err) {
      toast.error(errorMessage(err));
    }
    setSavingId(null);
    reload();
  };

  return (
    <>
      <header className="rg-adm-head">
        <div>
          <h1>Orders</h1>
          <p className="rg-muted">{matches.length} {matches.length === 1 ? 'order' : 'orders'}</p>
        </div>
      </header>
      <div className="rg-adm-filters">
        <input
          type="search"
          className="rg-input"
          placeholder="Search order, name, email or phone"
          aria-label="Search orders"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setVisible(PAGE_SIZE);
          }}
        />
        <div className="rg-chip-row" role="group" aria-label="Filter by status">
          {(['', ...ORDER_STATUSES] as const).map((status) => (
            <button
              key={status}
              type="button"
              className={`rg-chip ${filter === status ? 'is-active' : ''}`}
              aria-pressed={filter === status}
              onClick={() => {
                setFilter(status);
                setVisible(PAGE_SIZE);
              }}
            >
              {status || 'All'}
            </button>
          ))}
        </div>
      </div>

      <section className="rg-card" aria-label="Orders">
        <div className="rg-adm-scroll">
          <table className="rg-table">
            <thead>
              <tr>
                <th>Order</th><th>Customer</th><th>Placed</th><th className="is-num">Items</th>
                <th>Payment</th><th className="is-num">Total</th><th>Status</th>
              </tr>
            </thead>
            <tbody>
              {matches.slice(0, visible).map((order) => (
                <tr key={order.id}>
                  <td><Link to={`/order-receipt/${order.id}`} className="rg-link">{orderNumber(order.id)}</Link></td>
                  <td>{order.customer_name}<small>{order.email}</small></td>
                  <td>{formatDateTime(order.date)}</td>
                  <td className="is-num">{order.item_count}</td>
                  <td>{PAYMENT_LABELS[order.payment_method]}<small>{PAYMENT_STATUS_LABELS[order.payment_status]}</small></td>
                  <td className="is-num">{formatPrice(order.total_amount)}</td>
                  <td>
                    {order.status === 'Cancelled' ? (
                      <StatusTag status={order.status} />
                    ) : (
                      <select
                        className="rg-select rg-select--sm"
                        aria-label={`Status of ${orderNumber(order.id)}`}
                        value={order.status}
                        disabled={savingId === order.id}
                        onChange={(e) => changeStatus(order, e.target.value as OrderStatus)}
                      >
                        {ORDER_STATUSES.filter((s) => s !== 'Cancelled' || order.status !== 'Delivered').map((status) => (
                          <option key={status}>{status}</option>
                        ))}
                      </select>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {matches.length === 0 && <p className="rg-adm-none">No orders match.</p>}
        {matches.length > visible && (
          <div className="rg-adm-more">
            <button type="button" className="rg-btn rg-btn--outline rg-btn--sm" onClick={() => setVisible(visible + PAGE_SIZE)}>
              Show more ({matches.length - visible} left)
            </button>
          </div>
        )}
      </section>
    </>
  );
}
