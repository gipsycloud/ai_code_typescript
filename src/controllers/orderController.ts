import type { Request, Response } from "express";
import { checkoutSchema } from "../schemas/orders.js";
import { createPaidOrder, listUserOrders } from "../services/orderService.js";

export async function checkout(req: Request, res: Response) {
  const parsed = checkoutSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ errors: parsed.error.flatten() });
  const result = await createPaidOrder(req.user!.sub, parsed.data.productIds);
  if ("error" in result) return res.status(400).json(result);
  return res.status(201).json(result.order);
}

export async function list(req: Request, res: Response) { return res.json(await listUserOrders(req.user!.sub)); }

