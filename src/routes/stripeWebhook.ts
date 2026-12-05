import { Request, Response } from "express";
import { randomUUID } from "node:crypto";
import type Stripe from "stripe";
import prisma  from "../lib/prisma";
import {stripe } from "../lib/stripe";

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
if (!webhookSecret) throw new Error("STRIPE_WEBHOOK_SECRET is not set");

async function fullfill(session:Stripe.Checkout.Session) {
  const orderId = session.metadata?.orderId;
  if(!orderId) return;

  await prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId},
      include: { items: true},
    });
    if (!order) return;

    if(session.amount_subtotal !== order.totalCents) {
      console.error(`Amount mismatch on order ${orderId}`);
      return;
    }

    const updated = await tx.order.updateMany({
      where: { id: orderId, status: "PENDING"},
      data: { status: "PAID"}
    });
    if( updated.count == 0) return;
    for (const item of order.items) {
      await tx.orderItem.update({
        where: { id: item.id},
        data: { licenseKey: randomUUID().toUpperCase()},
      });
    }
  });
}

export async function stripeWebhook(req: Request, res: Response) {
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      req.headers["stripe-signature"] as string,
      webhookSecret as string
    )
  } catch (e) {
    console.error(e);
    return res.status(400).send("Invalid signature");
  }

  try {
    if (
      event.type === "checkout.session.completed" ||
      event.type === "checkout.session.async_payment_succeeded"
    ) {
      const session = event.data.object as Stripe.Checkout.Session;
      if(session.payment_status === "paid") await fullfill(session);
    }
    res.json({received: true});
  } catch (e) {
    console.error(e);
    res.status(500).send("Webhook handler failed");
  }
}