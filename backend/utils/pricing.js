// The one place order totals are worked out. The cart, checkout and the
// order itself all use it, so they always agree.
const FREE_DELIVERY_OVER = 499;
const DELIVERY_FEE = 40;

const round = (n) => Math.round(n * 100) / 100;

// items: [{ price, quantity }]. promo: a promo_codes row, or null.
function priceOrder(items, promo) {
  const subtotal = round(items.reduce((s, i) => s + Number(i.price) * i.quantity, 0));
  let discount = 0;
  if (promo) {
    const value = Number(promo.value);
    discount = promo.kind === "percent" ? round((subtotal * value) / 100) : Math.min(value, subtotal);
  }
  // Delivery depends on the value before any promo, so a code never adds a fee.
  const delivery_fee = subtotal === 0 || subtotal >= FREE_DELIVERY_OVER ? 0 : DELIVERY_FEE;
  return {
    subtotal,
    discount,
    delivery_fee,
    total: round(subtotal - discount + delivery_fee),
    free_delivery_over: FREE_DELIVERY_OVER,
  };
}

// Why a promo can't be used on this cart, or null when it can.
function promoProblem(promo, subtotal, previousOrders) {
  if (!promo || !promo.is_active) return "That promo code isn't valid";
  if (subtotal < Number(promo.min_subtotal))
    return `${promo.code} needs an order of at least ₹${Number(promo.min_subtotal)}`;
  if (promo.first_order_only && previousOrders > 0)
    return `${promo.code} is only for your first order`;
  return null;
}

module.exports = { priceOrder, promoProblem, FREE_DELIVERY_OVER, DELIVERY_FEE };
