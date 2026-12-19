import { prisma } from "./prisma";

// Puts the stock back and marks the order cancelled (only once).
export async function cancelOrder(id: number) {
  await prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id }, include: { items: true } });
    if (!order || order.status === "CANCELLED") return;
    for (const it of order.items) {
      if (it.productId) {
        await tx.product.updateMany({
          where: { id: it.productId },
          data: { stock: { increment: it.qty } },
        });
      }
      if (it.variantId) {
        await tx.variant.updateMany({ where: { id: it.variantId }, data: { stock: { increment: it.qty } } });
      }
    }
    await tx.order.update({ where: { id }, data: { status: "CANCELLED" } });
  });
}

export const ORDER_STATUSES = ["NEW", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"] as const;
export const PAYMENT_STATUSES = ["PENDING", "PAID", "FAILED"] as const;

// Cash the courier must collect at the door. Zero when the order is already paid.
export function codAmount(o: { paymentStatus: string; total: number }) {
  return o.paymentStatus === "PAID" ? 0 : o.total;
}
