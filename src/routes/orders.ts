import { Router } from "express";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import prisma  from "../lib/prisma";
import { requireAuth } from "../middleware/auth";

export const ordersRouter = Router();

const checkoutSchema = z.object({
  productIds: z.array(z.string()).min(1).max(20),
});

ordersRouter.post("/checkout", requireAuth, async(req, res) => {
  const parsed = checkoutSchema.safeParse(req.body);

  if(!parsed.success) {
    return res.status(400).json({ errors: parsed.error.flatten() });
  }

  const ids = [...new Set(parsed.data.productIds)];

  const products = await prisma.product.findMany({
    where: { id: { in: ids}, isActive: true },
  });
  if (products.length !== ids.length) {
    return res.status(400).json({ error: "One or more products are unavailable"});
  }
  const currencies = new Set(products.map((p) => p.currency));
  if(currencies.size >1) {
    return res.status(400).json({ error: "Cannot mix currencies in one order" });
  }

  const totalCents = products.reduce((sum, p)=> sum + p.priceCents, 0);

  const order = await prisma.order.create({
    data: {
      userId: req.user!.sub,
      status: "PAID",
      totalCents,
      items: {
        create: products.map((p) => ({
          productId: p.id,
          priceCents: p.priceCents,
          licenseKey: randomUUID().toUpperCase(),
        })),
      }
    },
    select: {
      id: true,
      status: true,
      totalCents: true,
      createdAt: true,
      items: {
        select: {
          id: true,
          productId: true,
          priceCents: true,
          licenseKey: true,
        },
      },
    },
  });
  return res.status(201).json(order);
});

ordersRouter.get("/", requireAuth, async (req, res) => {
  const orders = await prisma.order.findMany({
    where: { userId: req.user!.sub },
    orderBy: { createdAt: "desc"},
    select: {
      id: true,
      status: true,
      totalCents: true,
      createdAt: true,
      items: {
        select: {
          id: true,
          priceCents: true,
          licenseKey: true,
          product: { select: { name: true, slug: true} },
        },
      },
    },
  });
  res.json(orders);
})