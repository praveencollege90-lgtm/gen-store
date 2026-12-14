function generateReceipt(fullOrder) {
  const order = fullOrder.order;
  const details = fullOrder.details || [];
  const items = details.map((d) => ({
    product_id: d.product_id,
    name: d.product_name,
    quantity: d.quantity,
    price: Number(d.price),
    subtotal: Number(d.price) * Number(d.quantity),
  }));
  const total = items.reduce((s, it) => s + it.subtotal, 0);
  return {
    order_id: order.id,
    customer: {
      id: order.user_id,
      name: order.customer_name,
      email: order.email,
    },
    date: order.date,
    items,
    total_amount: Number(order.total_amount) || total,
    status: order.status,
    address: order.address,
  };
}

module.exports = { generateReceipt };
