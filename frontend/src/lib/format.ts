// Shared formatting helpers for the storefront.

const rupee = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Formats a number as Indian rupees, e.g. 1234.5 → "₹1,234.50". */
export function formatPrice(amount: number): string {
  return rupee.format(Number.isFinite(amount) ? amount : 0);
}

/** Whole-number discount between the original and the selling price, or 0. */
export function discountPercent(price: number, originalPrice?: number): number {
  if (!originalPrice || originalPrice <= price) return 0;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

const day = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

/** e.g. "16 Dec 2026". */
export const formatDate = (date: string) => day.format(new Date(date));

/** e.g. "16 Dec 2026, 4:05 pm". */
export const formatDateTime = (date: string) =>
  `${formatDate(date)}, ${new Date(date).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}`;

/** Order number as shown to people, e.g. "RG-00042". */
export const orderNumber = (id: number) => `RG-${String(id).padStart(5, '0')}`;

export const PAYMENT_LABELS = {
  cod: 'Cash on delivery',
  upi: 'UPI (demo)',
  card: 'Card (demo)',
} as const;

export const PAYMENT_STATUS_LABELS = {
  pending: 'To be paid',
  paid: 'Paid',
  refunded: 'Refunded',
} as const;
