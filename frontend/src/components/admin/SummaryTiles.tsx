import { ReactNode } from 'react';
import { TrendingDown, TrendingUp } from 'lucide-react';
import { formatPrice } from '../../lib/format';

/** What GET /reports/summary returns. */
export interface Summary {
  days: number;
  sales: number;
  orders: number;
  previous_sales: number;
  previous_orders: number;
  pending_orders: number;
  customers: number;
  low_stock: { id: number; name: string; unit: string | null; stock: number; category_name: string | null }[];
  top_products: { id: number; name: string; unit: string | null; units: number; sales: number }[];
  by_category: { category: string; sales: number }[];
}

export function StatTile({ label, value, note }: { label: string; value: string; note: ReactNode }) {
  return (
    <div className="rg-card rg-adm-tile">
      <span className="rg-adm-tile-label">{label}</span>
      <strong>{value}</strong>
      <span className="rg-adm-tile-note">{note}</span>
    </div>
  );
}

function Change({ now, before, days }: { now: number; before: number; days: number }) {
  if (before === 0) return <>No earlier period to compare</>;
  const percent = Math.round(((now - before) / before) * 100);
  const Icon = percent < 0 ? TrendingDown : TrendingUp;
  return (
    <>
      <span className={percent < 0 ? 'is-down' : percent > 0 ? 'is-up' : ''}>
        {percent !== 0 && <Icon size={14} aria-hidden="true" />} {percent > 0 ? '+' : ''}{percent}%
      </span>{' '}
      vs previous {days} days
    </>
  );
}

/** Sales and order totals, compared with the period before. */
export function SummaryTiles({ summary }: { summary: Summary }) {
  const { days, sales, orders, previous_sales, previous_orders } = summary;
  return (
    <>
      <StatTile label="Sales" value={formatPrice(sales)} note={<Change now={sales} before={previous_sales} days={days} />} />
      <StatTile label="Orders" value={orders.toLocaleString('en-IN')} note={<Change now={orders} before={previous_orders} days={days} />} />
    </>
  );
}
