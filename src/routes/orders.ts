import { Router } from "express";
import {check, z } from "zod";
import prisma  from "../lib/prisma";
import {stripe } from "../lib/stripe";
import { requireAuth } from "../middleware/auth";
import { parse } from "dotenv";

export const ordersRouter = Router();

const checkoutSchema = z.object({
  productIds: z.array(z.string()).min(1).max(20),
});

ordersRouter.post("/checkout", async(req, res) => {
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
      totalCents,
      items: {
        create: products.map((p) => ({ productId: p.id, priceCents: p.priceCents })),
      }
    }
  });
  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      client_reference_id: order.id,
      metadata: {
        orderId: order.id
      },
      line_items: products.map((p) => ({
        quantity: 1,
        price_data: {
          currency: p.currency.toLowerCase(),
          unit_amount: p.priceCents,
          product_data: { name: p.name }
        },
      })),
      success_url: `${process.env.APP_URL}/orders/success?order=${order.id}`,
      cancel_url: `${process.env.APP_URL}/orders/cancelled`,
    });

    await prisma.order.update({
      where: { id: order.id},
      data: { stripeSessionId: session.id },
    });

  } catch (e) {
    await prisma.order.update({ where: { id: order.id}, data: { status: "FAILED"}});
    console.error(e);
    res.status(502).json({ error: "Could not start payment"});
  }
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