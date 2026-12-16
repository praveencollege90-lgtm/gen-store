import { useState } from 'react';
import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useLoad } from '../../hooks/useLoad';
import { api } from '../../lib/api';
import { formatPrice } from '../../lib/format';
import { LoadError, PageSkeleton } from '../store/Feedback';
import { Summary, SummaryTiles } from './SummaryTiles';

const PERIODS = [7, 30, 60];
const COLOUR = '#1c8a5a';
const TICK = { fontSize: 12, fill: '#5e6a63' };

const wholeRupees = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`;
// "2026-12-16" → "16 Dec", without shifting it between time zones.
const shortDay = (day: string) =>
  new Date(`${day}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

function SalesTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const row = payload[0].payload;
  return (
    <div className="rg-chart-tip">
      <strong>{formatPrice(row.sales)}</strong>
      <span>{row.category ?? shortDay(row.day)}</span>
      {row.orders !== undefined && <span>{row.orders} {row.orders === 1 ? 'order' : 'orders'}</span>}
    </div>
  );
}

export function ReportsSection() {
  const [days, setDays] = useState(30);
  const { data, error, loading, reload } = useLoad(async () => {
    const [summary, { sales }] = await Promise.all([
      api<Summary>(`/reports/summary?days=${days}`),
      api<{ sales: { day: string; sales: number; orders: number }[] }>(`/reports/sales?days=${days}`),
    ]);
    return { summary, sales };
  }, [days]);

  if (error) return <LoadError message={error} onRetry={reload} />;
  if (!data) return <PageSkeleton heights={[120, 340]} />;
  const { summary, sales } = data;
  const average = summary.orders ? summary.sales / summary.orders : 0;

  return (
    <>
      <header className="rg-adm-head">
        <div>
          <h1>Reports</h1>
          <p className="rg-muted">Cancelled orders are not counted</p>
        </div>
        <div className="rg-tabs" role="group" aria-label="Period">
          {PERIODS.map((n) => (
            <button key={n} type="button" className={`rg-tab ${days === n ? 'is-active' : ''}`} aria-pressed={days === n} onClick={() => setDays(n)}>
              {n} days
            </button>
          ))}
        </div>
      </header>

      <div style={{ display: 'grid', gap: 20, opacity: loading ? 0.55 : 1 }}>
        <div className="rg-adm-tiles">
          <SummaryTiles summary={summary} />
          <div className="rg-card rg-adm-tile">
            <span className="rg-adm-tile-label">Average order</span>
            <strong>{formatPrice(average)}</strong>
            <span className="rg-adm-tile-note">Sales divided by orders</span>
          </div>
        </div>

        <section className="rg-card rg-card-pad" aria-labelledby="rg-rep-daily">
          <h2 id="rg-rep-daily" className="rg-card-title">Sales per day</h2>
          <div aria-hidden="true">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={sales} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="#ece7db" />
                <XAxis dataKey="day" tickFormatter={shortDay} tick={TICK} tickLine={false} axisLine={{ stroke: '#d4ccbb' }} minTickGap={28} />
                <YAxis tickFormatter={wholeRupees} tick={TICK} tickLine={false} axisLine={false} width={64} />
                <Tooltip content={<SalesTooltip />} cursor={{ fill: '#f3eee3' }} />
                <Bar dataKey="sales" fill={COLOUR} maxBarSize={24} radius={[4, 4, 0, 0]} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <details className="rg-chart-table">
            <summary>Show as a table</summary>
            <div className="rg-adm-scroll" style={{ maxHeight: 320 }}>
              <table className="rg-table">
                <thead><tr><th>Day</th><th className="is-num">Orders</th><th className="is-num">Sales</th></tr></thead>
                <tbody>
                  {[...sales].reverse().map((row) => (
                    <tr key={row.day}><td>{shortDay(row.day)}</td><td className="is-num">{row.orders}</td><td className="is-num">{formatPrice(row.sales)}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </section>

        <div className="rg-adm-halves">
          <section className="rg-card rg-card-pad" aria-labelledby="rg-rep-cat">
            <h2 id="rg-rep-cat" className="rg-card-title">Product sales by category</h2>
            {summary.by_category.length === 0 ? (
              <p className="rg-muted">No sales in this period.</p>
            ) : (
              <>
                <div aria-hidden="true">
                  <ResponsiveContainer width="100%" height={summary.by_category.length * 44}>
                    <BarChart data={summary.by_category} layout="vertical" margin={{ top: 0, right: 74, left: 0, bottom: 0 }}>
                      <XAxis type="number" hide />
                      <YAxis type="category" dataKey="category" tick={{ ...TICK, fill: '#3a4540' }} tickLine={false} axisLine={false} width={116} />
                      <Tooltip content={<SalesTooltip />} cursor={{ fill: '#f3eee3' }} />
                      <Bar dataKey="sales" fill={COLOUR} barSize={18} radius={[0, 4, 4, 0]} isAnimationActive={false}>
                        <LabelList dataKey="sales" position="right" formatter={wholeRupees} style={{ ...TICK, fill: '#18201c', fontWeight: 600 }} />
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <ul className="rg-sr-only">
                  {summary.by_category.map((c) => <li key={c.category}>{c.category}: {formatPrice(c.sales)}</li>)}
                </ul>
              </>
            )}
          </section>
          <section className="rg-card" aria-labelledby="rg-rep-top">
            <div className="rg-adm-card-head"><h2 id="rg-rep-top">Top products</h2></div>
            <div className="rg-adm-scroll">
              <table className="rg-table">
                <thead><tr><th>Product</th><th className="is-num">Sold</th><th className="is-num">Sales</th></tr></thead>
                <tbody>
                  {summary.top_products.map((p) => (
                    <tr key={p.id}><td>{p.name}<small>{p.unit}</small></td><td className="is-num">{p.units}</td><td className="is-num">{formatPrice(p.sales)}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
