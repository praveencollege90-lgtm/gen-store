import { useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowLeft, Check, CheckCircle2, Download, Home, Mail, PackageCheck, Phone, Printer, Star, Truck, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';
import { useLoad } from '../hooks/useLoad';
import { api, errorMessage } from '../lib/api';
import { formatDateTime, formatPrice, orderNumber, PAYMENT_LABELS, PAYMENT_STATUS_LABELS } from '../lib/format';
import { Receipt } from '../types';
import { Empty, LoadError, Page, PageSkeleton } from './store/Feedback';
import { OrderTotals, StatusTag } from './store/OrderSummary';
import { STORE } from './store/storeInfo';

const STEPS = [
  { status: 'Pending', label: 'Order placed', icon: Check },
  { status: 'Processing', label: 'Being packed', icon: PackageCheck },
  { status: 'Shipped', label: 'Out for delivery', icon: Truck },
  { status: 'Delivered', label: 'Delivered', icon: Home },
];

function receiptText(order: Receipt) {
  const line = '-'.repeat(50);
  return [
    STORE.name.toUpperCase(),
    'Order receipt',
    line,
    `Order:    ${orderNumber(order.order_id)}`,
    `Placed:   ${formatDateTime(order.date)}`,
    `Status:   ${order.status}`,
    `Payment:  ${PAYMENT_LABELS[order.payment_method]}, ${PAYMENT_STATUS_LABELS[order.payment_status].toLowerCase()}`,
    '',
    `Name:     ${order.customer.name}`,
    `Phone:    ${order.customer.phone ?? '-'}`,
    `Address:  ${order.address}`,
    line,
    ...order.items.map(
      (item, i) =>
        `${i + 1}. ${item.name}${item.unit ? ` (${item.unit})` : ''}\n   ${item.quantity} x ${formatPrice(item.price)} = ${formatPrice(item.subtotal)}`
    ),
    line,
    `Subtotal: ${formatPrice(order.subtotal)}`,
    ...(order.discount > 0 ? [`Discount: -${formatPrice(order.discount)} (${order.promo_code})`] : []),
    `Delivery: ${order.delivery_fee > 0 ? formatPrice(order.delivery_fee) : 'Free'}`,
    `TOTAL:    ${formatPrice(order.total_amount)} (including GST)`,
    line,
    `Thank you for shopping with ${STORE.name}!`,
  ].join('\n');
}

function downloadReceipt(order: Receipt) {
  const url = URL.createObjectURL(new Blob([receiptText(order)], { type: 'text/plain;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `receipt-${orderNumber(order.order_id)}.txt`;
  link.click();
  URL.revokeObjectURL(url);
}

/** One order: the confirmation after checkout, and its details later on. */
export function OrderReceiptPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const justPlaced = Boolean((useLocation().state as { justPlaced?: boolean } | null)?.justPlaced);
  const [cancelling, setCancelling] = useState(false);
  const { data: order, error, status, reload } = useLoad<Receipt>(
    () => api(`/orders/receipt/${id}`).then((data) => data.receipt),
    [id]
  );

  if (status === 404)
    return (
      <Page>
        <Empty icon={PackageCheck} title="Order not found" text="Check the link, or pick the order from your order history.">
          <Link to="/orders" className="rg-btn rg-btn--primary rg-btn--lg">My orders</Link>
        </Empty>
      </Page>
    );
  if (error) return <Page><LoadError message={error} onRetry={reload} /></Page>;
  if (!order) return <Page narrow><PageSkeleton heights={[180, 320]} /></Page>;

  const isCancelled = order.status === 'Cancelled';
  const isMine = order.customer.email === user?.email;
  const reached = STEPS.findIndex((step) => step.status === order.status);

  const handleCancel = async () => {
    if (!window.confirm(`Cancel order ${orderNumber(order.order_id)}? This can't be undone.`)) return;
    setCancelling(true);
    try {
      await api(`/orders/${order.order_id}/cancel`, { method: 'POST' });
      toast.success('Your order was cancelled');
    } catch (err) {
      toast.error(errorMessage(err));
    }
    setCancelling(false);
    reload();
  };

  return (
    <Page narrow>
      {justPlaced && !isCancelled ? (
        <div className="rg-success">
          <div className="rg-success-icon"><CheckCircle2 /></div>
          <h1 className="rg-h1">Order placed!</h1>
          <p className="rg-lead" style={{ marginTop: 8 }}>
            Thank you, {order.customer.name.split(' ')[0]}. We're getting your order ready.
          </p>
        </div>
      ) : (
        <header style={{ marginBottom: 24 }}>
          <Link to="/orders" className="rg-link rg-no-print"><ArrowLeft size={16} /> My orders</Link>
          <h1 className="rg-h1" style={{ marginTop: 12 }}>Order {orderNumber(order.order_id)}</h1>
        </header>
      )}

      <div style={{ display: 'grid', gap: 20 }}>
        <section className="rg-card rg-card-pad" aria-labelledby="rg-order-details">
          <h2 id="rg-order-details" className="rg-card-title" style={{ justifyContent: 'space-between' }}>
            Order details <StatusTag status={order.status} />
          </h2>
          <dl className="rg-meta-grid" style={{ margin: 0 }}>
            <div className="rg-meta"><dt>Order number</dt><dd>{orderNumber(order.order_id)}</dd></div>
            <div className="rg-meta"><dt>Placed on</dt><dd>{formatDateTime(order.date)}</dd></div>
            <div className="rg-meta"><dt>Deliver to</dt><dd>{order.customer.name}</dd></div>
            <div className="rg-meta"><dt>Phone</dt><dd>{order.customer.phone ?? 'Not given'}</dd></div>
            <div className="rg-meta"><dt>Payment</dt><dd>{PAYMENT_LABELS[order.payment_method]}</dd></div>
            <div className="rg-meta"><dt>Payment status</dt><dd>{PAYMENT_STATUS_LABELS[order.payment_status]}</dd></div>
            <div className="rg-meta" style={{ gridColumn: '1 / -1' }}><dt>Delivery address</dt><dd>{order.address}</dd></div>
          </dl>
        </section>

        <section className="rg-card rg-card-pad" aria-labelledby="rg-items">
          <h2 id="rg-items" className="rg-card-title">Items</h2>
          <div className="rg-mini-items" style={{ maxHeight: 'none' }}>
            {order.items.map((item) => (
              <div key={item.product_id} className="rg-mini-item">
                <div className="rg-mini-thumb">
                  {item.image && <img src={item.image} alt="" />}
                  <b>{item.quantity}</b>
                </div>
                <div>
                  <p>{item.name}</p>
                  <span className="rg-muted rg-small">
                    {item.unit ? `${item.unit} · ` : ''}{item.quantity} × {formatPrice(item.price)}
                  </span>
                  {order.status === 'Delivered' && isMine && (
                    <Link to={`/product/${item.product_id}#reviews`} className="rg-link rg-small rg-no-print" style={{ marginLeft: 10 }}>
                      <Star size={13} /> Review
                    </Link>
                  )}
                </div>
                <strong>{formatPrice(item.subtotal)}</strong>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 20, paddingTop: 20, borderTop: '1px solid var(--rg-border)' }}>
            <OrderTotals
              subtotal={order.subtotal}
              discount={order.discount}
              promoCode={order.promo_code}
              deliveryFee={order.delivery_fee}
              total={order.total_amount}
            />
          </div>
        </section>

        <section className="rg-card rg-card-pad rg-no-print" aria-labelledby="rg-status">
          <h2 id="rg-status" className="rg-card-title">Progress</h2>
          {isCancelled ? (
            <p className="rg-note rg-note--warn" style={{ margin: 0 }}>
              <XCircle />
              This order was cancelled.{order.payment_status === 'refunded' && ' The demo payment was refunded.'}
            </p>
          ) : (
            <ol className="rg-timeline">
              {STEPS.map(({ label, icon: Icon }, i) => (
                <li key={label} className={i <= reached ? 'is-done' : ''}>
                  <span className="rg-timeline-dot"><Icon /></span>
                  <div>
                    <strong>{label}</strong>
                    <span>{i === 0 ? formatDateTime(order.date) : i < reached ? 'Done' : i === reached ? 'Current status' : 'To come'}</span>
                  </div>
                </li>
              ))}
            </ol>
          )}
          {order.status === 'Pending' && isMine && (
            <button type="button" className="rg-btn rg-btn--danger rg-btn--sm" style={{ marginTop: 18 }} onClick={handleCancel} disabled={cancelling}>
              <XCircle /> {cancelling ? 'Cancelling…' : 'Cancel order'}
            </button>
          )}
        </section>

        <div className="rg-no-print" style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          <button type="button" className="rg-btn rg-btn--outline rg-btn--lg" style={{ flex: '1 1 200px' }} onClick={() => downloadReceipt(order)}>
            <Download /> Download receipt
          </button>
          <button type="button" className="rg-btn rg-btn--outline rg-btn--lg" style={{ flex: '1 1 160px' }} onClick={() => window.print()}>
            <Printer /> Print
          </button>
          <Link to="/products" className="rg-btn rg-btn--primary rg-btn--lg" style={{ flex: '1 1 200px' }}>
            Continue shopping
          </Link>
        </div>

        <div className="rg-note rg-note--info rg-no-print" style={{ justifyContent: 'center', flexWrap: 'wrap' }}>
          Need help with your order?
          <a href={`mailto:${STORE.email}`} className="rg-link"><Mail size={15} /> {STORE.email}</a>
          <a href={STORE.phoneHref} className="rg-link"><Phone size={15} /> {STORE.phone}</a>
        </div>
      </div>
    </Page>
  );
}
