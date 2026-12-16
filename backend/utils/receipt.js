function generateReceipt({ order, details }) {
  return {
    order_id: order.id,
    date: order.date,
    status: order.status,
    customer: { name: order.customer_name, email: order.email, phone: order.phone },
    address: [order.address, order.city, order.pincode].filter(Boolean).join(", "),
    payment_method: order.payment_method,
    payment_status: order.payment_status,
    items: details.map((d) => ({
      product_id: d.product_id,
      name: d.product_name,
      unit: d.unit,
      image: d.image,
      quantity: d.quantity,
      price: d.price,
      subtotal: Math.round(d.price * d.quantity * 100) / 100,
    })),
    subtotal: order.subtotal,
    discount: order.discount,
    promo_code: order.promo_code,
    delivery_fee: order.delivery_fee,
    total_amount: order.total_amount,
  };
}

module.exports = { generateReceipt };
