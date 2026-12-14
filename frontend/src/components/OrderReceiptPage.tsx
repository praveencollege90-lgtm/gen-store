import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, CheckCircle2, Download, Home, Mail, PackageCheck, Phone, Printer, Truck } from 'lucide-react';
import { formatPrice } from '../lib/format';
import { STORE } from './store/storeInfo';

export function OrderReceiptPage() {
  const [orderData, setOrderData] = useState<any>(null);

  useEffect(() => {
    const storedOrder = sessionStorage.getItem('lastOrder');
    if (storedOrder) {
      setOrderData(JSON.parse(storedOrder));
    }
  }, []);

  const handleDownloadReceipt = () => {
    if (!orderData) return;

    const receiptText = `
RANGAR GENSTORE
Order Receipt
${'-'.repeat(50)}

Order ID: ${orderData.id}
Date: ${new Date(orderData.date).toLocaleString()}

Customer Information:
Name: ${orderData.customerName}
Phone: ${orderData.phone}
Address: ${orderData.address}

${'-'.repeat(50)}
Items Purchased:
${orderData.items
  .map(
    (item: any, index: number) =>
      `${index + 1}. ${item.name}
   Quantity: ${item.quantity}
   Price: ${formatPrice(item.price)}
   Subtotal: ${formatPrice(item.price * item.quantity)}`
  )
  .join('\n\n')}

${'-'.repeat(50)}
Total Amount: ${formatPrice(orderData.total)}
${'-'.repeat(50)}

Thank you for shopping with Rangar GenStore!
    `.trim();

    const blob = new Blob([receiptText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `receipt-${orderData.id}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (!orderData) {
    return (
      <div className="rg-page">
        <div className="rg-container">
          <div className="rg-empty">
            <div className="rg-empty-icon"><PackageCheck /></div>
            <h2>No order found</h2>
            <p>Your most recent order will show here after you check out.</p>
            <div className="rg-empty-actions">
              <Link to="/" className="rg-btn rg-btn--primary rg-btn--lg">Go to home</Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const placedAt = new Date(orderData.date);
  const steps = [
    { label: 'Order confirmed', detail: placedAt.toLocaleString('en-IN'), done: true, icon: Check },
    { label: 'Processing', detail: 'Pending', done: false, icon: PackageCheck },
    { label: 'Shipped', detail: 'Pending', done: false, icon: Truck },
    { label: 'Delivered', detail: 'Pending', done: false, icon: Home },
  ];

  return (
    <div className="rg-page">
      <div className="rg-container" style={{ maxWidth: 880 }}>
        <div className="rg-success">
          <div className="rg-success-icon"><CheckCircle2 /></div>
          <h1 className="rg-h1">Order confirmed!</h1>
          <p className="rg-lead" style={{ marginTop: 8 }}>
            Thank you for your purchase. Your order has been successfully placed.
          </p>
        </div>

        <div style={{ display: 'grid', gap: 20 }}>
          <section className="rg-card rg-card-pad" aria-labelledby="rg-order-details">
            <h2 id="rg-order-details" className="rg-card-title">Order details</h2>
            <dl className="rg-meta-grid" style={{ margin: 0 }}>
              <div className="rg-meta"><dt>Order ID</dt><dd>{orderData.id}</dd></div>
              <div className="rg-meta"><dt>Order date</dt><dd>{placedAt.toLocaleDateString('en-IN')}</dd></div>
              <div className="rg-meta"><dt>Customer</dt><dd>{orderData.customerName}</dd></div>
              <div className="rg-meta"><dt>Phone</dt><dd>{orderData.phone}</dd></div>
              <div className="rg-meta" style={{ gridColumn: '1 / -1' }}><dt>Delivery address</dt><dd>{orderData.address}</dd></div>
            </dl>
          </section>

          <section className="rg-card rg-card-pad" aria-labelledby="rg-items">
            <h2 id="rg-items" className="rg-card-title">Items purchased</h2>
            <div className="rg-mini-items" style={{ maxHeight: 'none' }}>
              {orderData.items.map((item: any, index: number) => (
                <div key={index} className="rg-mini-item">
                  <div className="rg-mini-thumb">
                    {item.image && <img src={item.image} alt="" />}
                    <b>{item.quantity}</b>
                  </div>
                  <div>
                    <p>{item.name}</p>
                    <span className="rg-muted rg-small">
                      {item.quantity} × {formatPrice(item.price)}
                    </span>
                  </div>
                  <strong>{formatPrice(item.price * item.quantity)}</strong>
                </div>
              ))}
            </div>
            <dl className="rg-summary-rows">
              <div className="rg-summary-total" style={{ marginTop: 20 }}>
                <dt>Total amount</dt>
                <dd>{formatPrice(orderData.total)}</dd>
              </div>
            </dl>
          </section>

          <section className="rg-card rg-card-pad" aria-labelledby="rg-status">
            <h2 id="rg-status" className="rg-card-title">Order status</h2>
            <ol className="rg-timeline">
              {steps.map(({ label, detail, done, icon: Icon }) => (
                <li key={label} className={done ? 'is-done' : ''}>
                  <span className="rg-timeline-dot"><Icon /></span>
                  <div>
                    <strong>{label}</strong>
                    <span>{detail}</span>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <button type="button" className="rg-btn rg-btn--outline rg-btn--lg" style={{ flex: '1 1 200px' }} onClick={handleDownloadReceipt}>
              <Download /> Download receipt
            </button>
            <button type="button" className="rg-btn rg-btn--outline rg-btn--lg" style={{ flex: '1 1 160px' }} onClick={() => window.print()}>
              <Printer /> Print
            </button>
            <Link to="/" className="rg-btn rg-btn--primary rg-btn--lg" style={{ flex: '1 1 200px' }}>
              <Home /> Back to home
            </Link>
          </div>

          <div className="rg-note rg-note--info" style={{ justifyContent: 'center', flexWrap: 'wrap' }}>
            Need help with your order?
            <a href={`mailto:${STORE.email}`} className="rg-link"><Mail size={15} /> {STORE.email}</a>
            <a href={STORE.phoneHref} className="rg-link"><Phone size={15} /> {STORE.phone}</a>
          </div>
        </div>
      </div>
    </div>
  );
}
