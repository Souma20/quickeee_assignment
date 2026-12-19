import type { OrderRecord } from '../types/store'
import { formatDateTimeIST, formatDeliveryDate, formatINR } from './format'

export function buildReceiptText(order: OrderRecord): string {
  const lines = [
    `kāru. — Order Receipt`,
    `================================`,
    `Order ID: ${order.orderId}`,
    `Placed on: ${formatDateTimeIST(order.placedAt)}`,
    `Payment: ${order.paymentSummary}`,
    `Est. Delivery: ${formatDeliveryDate(order.estimatedDeliveryDate)} (${order.deliverySlotLabel})`,
    ``,
    `Deliver to:`,
    `${order.address.name} (${order.address.label})`,
    `${order.address.line1}${order.address.line2 ? `, ${order.address.line2}` : ''}`,
    `${order.address.city}, ${order.address.state} - ${order.address.pincode}`,
    `Phone: +91 ${order.address.phone}`,
    ``,
    `Items:`,
    ...order.items.map(
      (item) =>
        `• ${item.name} (${item.variantLabel}) × ${item.quantity} — ${formatINR(item.price * item.quantity)}`,
    ),
    ``,
    `--------------------------------`,
    `Total MRP:        ${formatINR(order.totals.totalMrp)}`,
    `Product Discount: -${formatINR(order.totals.productDiscount)}`,
  ]

  if (order.totals.couponDiscount > 0 && order.totals.appliedCoupon) {
    lines.push(
      `Coupon (${order.totals.appliedCoupon.code}): -${formatINR(order.totals.couponDiscount)}`,
    )
  }

  lines.push(
    `Delivery Fee:     ${order.totals.deliveryFee === 0 ? 'FREE' : formatINR(order.totals.deliveryFee)}`,
    `Amount Paid:      ${formatINR(order.totals.amountPayable)}`,
    `================================`,
    `Thank you for brewing with kāru.`,
    `Made with ❤️ by Souma (Demo checkout — no real charge made)`,
  )

  return lines.join('\n')
}

export function downloadReceipt(order: OrderRecord): void {
  const text = buildReceiptText(order)
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `karu-receipt-${order.orderId}.txt`
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}
