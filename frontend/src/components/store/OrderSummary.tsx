import { formatPrice } from '../../lib/format';

interface OrderTotalsProps {
  subtotal: number;
  discount: number;
  promoCode?: string | null;
  deliveryFee: number;
  total: number;
  totalLabel?: string;
}

/** Subtotal, discount, delivery and total rows, for cart, checkout and receipt. */
export function OrderTotals({ subtotal, discount, promoCode, deliveryFee, total, totalLabel = 'Total' }: OrderTotalsProps) {
  return (
    <dl className="rg-summary-rows">
      <div className="rg-summary-row">
        <dt>Subtotal</dt>
        <dd>{formatPrice(subtotal)}</dd>
      </div>
      {discount > 0 && (
        <div className="rg-summary-row">
          <dt>Discount{promoCode ? ` (${promoCode})` : ''}</dt>
          <dd className="rg-free">−{formatPrice(discount)}</dd>
        </div>
      )}
      <div className="rg-summary-row">
        <dt>Delivery</dt>
        <dd className={deliveryFee === 0 ? 'rg-free' : ''}>{deliveryFee === 0 ? 'FREE' : formatPrice(deliveryFee)}</dd>
      </div>
      <div className="rg-summary-total">
        <dt>
          {totalLabel}
          <small>Including GST</small>
        </dt>
        <dd>{formatPrice(total)}</dd>
      </div>
    </dl>
  );
}

const STATUS_TONES: Record<string, string> = {
  Pending: 'amber',
  Processing: 'amber',
  Shipped: 'green',
  Delivered: 'green',
  Cancelled: 'muted',
};

export function StatusTag({ status }: { status: string }) {
  return <span className={`rg-tag rg-tag--${STATUS_TONES[status] ?? 'muted'}`}>{status}</span>;
}
