import { randomUUID } from "node:crypto";
import prisma from "../lib/prisma.js";

export async function createPaidOrder(userId: string, productIds: string[]) {
  const ids = [...new Set(productIds)];
  const products = await prisma.product.findMany({ where: { id: { in: ids }, isActive: true } });
  if (products.length !== ids.length) return { error: "One or more products are unavailable" } as const;
  if (new Set(products.map((product) => product.currency)).size > 1) {
    return { error: "Cannot mix currencies in one order" } as const;
  }

  const order = await prisma.order.create({
    data: {
      userId,
      status: "PAID",
      totalCents: products.reduce((sum, product) => sum + product.priceCents, 0),
      items: { create: products.map((product) => ({ productId: product.id, priceCents: product.priceCents, licenseKey: randomUUID().toUpperCase() })) },
    },
    select: { id: true, status: true, totalCents: true, createdAt: true, items: { select: { id: true, productId: true, priceCents: true, licenseKey: true } } },
  });
  return { order } as const;
}

export function listUserOrders(userId: string) {
  return prisma.order.findMany({
    where: { userId }, orderBy: { createdAt: "desc" },
    select: { id: true, status: true, totalCents: true, createdAt: true, items: { select: { id: true, priceCents: true, licenseKey: true, product: { select: { name: true, slug: true } } } } },
  });
}

