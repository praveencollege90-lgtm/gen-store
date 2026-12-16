import { Link } from 'react-router-dom';
import { useLoad } from '../../hooks/useLoad';
import { api } from '../../lib/api';
import { formatDateTime, formatPrice, orderNumber } from '../../lib/format';
import { OrderSummary } from '../../types';
import { LoadError, PageSkeleton } from '../store/Feedback';
import { StatusTag } from '../store/OrderSummary';
import { StatTile, Summary, SummaryTiles } from './SummaryTiles';

export function OverviewSection() {
  const { data, error, reload } = useLoad(async () => {
    const [summary, { orders }] = await Promise.all([
      api<Summary>('/reports/summary?days=30'),
      api<{ orders: OrderSummary[] }>('/orders/admin/all'),
    ]);
    return { summary, recent: orders.slice(0, 6) };
  }, []);

  if (error) return <LoadError message={error} onRetry={reload} />;
  if (!data) return <PageSkeleton heights={[120, 360]} />;
  const { summary, recent } = data;

  return (
    <>
      <header className="rg-adm-head">
        <div>
          <h1>Dashboard</h1>
          <p className="rg-muted">The last 30 days, not counting cancelled orders</p>
        </div>
      </header>
      <div className="rg-adm-tiles">
        <SummaryTiles summary={summary} />
        <StatTile label="Orders to prepare" value={summary.pending_orders.toLocaleString('en-IN')} note="Placed, not yet started" />
        <StatTile label="Customers" value={summary.customers.toLocaleString('en-IN')} note="Registered accounts" />
      </div>

      <div className="rg-adm-cols">
        <section className="rg-card" aria-labelledby="rg-adm-recent">
          <div className="rg-adm-card-head">
            <h2 id="rg-adm-recent">Recent orders</h2>
            <Link to="/admin/orders" className="rg-link">All orders</Link>
          </div>
          <div className="rg-adm-scroll">
            <table className="rg-table">
              <thead>
                <tr><th>Order</th><th>Customer</th><th>Placed</th><th>Status</th><th className="is-num">Total</th></tr>
              </thead>
              <tbody>
                {recent.map((order) => (
                  <tr key={order.id}>
                    <td><Link to={`/order-receipt/${order.id}`} className="rg-link">{orderNumber(order.id)}</Link></td>
                    <td>{order.customer_name}</td>
                    <td>{formatDateTime(order.date)}</td>
                    <td><StatusTag status={order.status} /></td>
                    <td className="is-num">{formatPrice(order.total_amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {recent.length === 0 && <p className="rg-adm-none">No orders yet.</p>}
        </section>

        <section className="rg-card" aria-labelledby="rg-adm-low">
          <div className="rg-adm-card-head">
            <h2 id="rg-adm-low">Low stock</h2>
            <Link to="/admin/products" className="rg-link">Products</Link>
          </div>
          <ul className="rg-adm-list">
            {summary.low_stock.map((product) => (
              <li key={product.id}>
                <div>
                  <strong>{product.name}</strong>
                  <span className="rg-muted rg-small">{[product.unit, product.category_name].filter(Boolean).join(' · ')}</span>
                </div>
                <span className={`rg-stock rg-stock--${product.stock === 0 ? 'out' : 'low'}`}>
                  {product.stock === 0 ? 'Out of stock' : `${product.stock} left`}
                </span>
              </li>
            ))}
          </ul>
          {summary.low_stock.length === 0 && <p className="rg-adm-none">Everything is well stocked.</p>}
        </section>
      </div>
    </>
  );
}
