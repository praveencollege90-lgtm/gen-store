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
