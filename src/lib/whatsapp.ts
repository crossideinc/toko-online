interface OrderItemInput {
  productNameSnapshot: string;
  qty: number;
  unitPrice: number;
  unitDiscountPrice: number | null;
  lineTotal: number;
}

interface OrderInput {
  orderCode: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  deliveryType: string;
  distanceKm: number;
  shippingFee: number;
  subtotal: number;
  discountTotal: number;
  grandTotal: number;
  items: OrderItemInput[];
}

/**
 * Format the WhatsApp order message
 */
export function formatOrderMessage(
  order: OrderInput,
  storeName: string
): string {
  const lines: string[] = [];

  lines.push(`🛒 *PESANAN BARU - ${storeName}*`);
  lines.push("");
  lines.push(`📋 Kode: *${order.orderCode}*`);
  lines.push(`👤 Nama: ${order.customerName}`);
  lines.push(`📱 Telepon: ${order.customerPhone}`);
  lines.push(`📍 Alamat: ${order.customerAddress}`);
  lines.push(`🚚 Pengiriman: ${order.deliveryType === "delivery" ? "Antar" : "Ambil Sendiri"}`);

  if (order.deliveryType === "delivery") {
    lines.push(`📏 Jarak: ${order.distanceKm.toFixed(1)} km`);
  }

  lines.push("");
  lines.push("📦 *Detail Pesanan:*");
  lines.push("─────────────────");

  for (const item of order.items) {
    const price = item.unitDiscountPrice ?? item.unitPrice;
    const priceLabel = item.unitDiscountPrice
      ? `Rp${formatNumber(item.unitDiscountPrice)} (diskon dari Rp${formatNumber(item.unitPrice)})`
      : `Rp${formatNumber(item.unitPrice)}`;
    lines.push(`• ${item.productNameSnapshot}`);
    lines.push(`  ${item.qty} x ${priceLabel} = Rp${formatNumber(item.lineTotal)}`);
  }

  lines.push("─────────────────");
  lines.push(`Subtotal: Rp${formatNumber(order.subtotal)}`);

  if (order.discountTotal > 0) {
    lines.push(`Diskon: -Rp${formatNumber(order.discountTotal)}`);
  }

  if (order.shippingFee > 0) {
    lines.push(`Ongkir: Rp${formatNumber(order.shippingFee)}`);
  }

  lines.push(`*TOTAL: Rp${formatNumber(order.grandTotal)}*`);
  lines.push("");
  lines.push("Terima kasih telah berbelanja! 🙏");

  return lines.join("\n");
}

/**
 * Generate WhatsApp deep link URL
 */
export function generateWhatsAppUrl(
  phoneNumber: string,
  message: string
): string {
  const encodedMessage = encodeURIComponent(message);
  return `https://wa.me/${phoneNumber}?text=${encodedMessage}`;
}

function formatNumber(num: number): string {
  return Math.round(num).toLocaleString("id-ID");
}
