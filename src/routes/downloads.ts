import { Router } from "express";
import prisma  from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";
import { createDownloadUrl } from "../lib/storage.js";
import { z } from "zod";

export const downloadsRouter = Router();

const paramsSchema = z.object({ orderItemId: z.string().min(1)})

// GET /api/downloads/:orderItemId
downloadsRouter.get("/:orderItemId", requireAuth, async (req, res) => {
  const parsed = paramsSchema.safeParse(req.params);
  if(!parsed.success) return res.status(400).json({ error: "Invalid id" });
  const { orderItemId } = parsed.data;
  const item = await prisma.orderItem.findFirst({
    where: {
      id: orderItemId,
      order: { userId: req.user!.sub, status: "PAID" }, // must be MY order and PAID
    },
    include: { product: true },
  });

  // Same response for "not yours" and "doesn't exist"
  if (!item) return res.status(404).json({ error: "Not found" });

  if (!item.product.fileKey) {
    return res.status(404).json({ error: "This product has no downloadable file" });
  }

  const url = await createDownloadUrl(
    item.product.fileKey,
    `${item.product.slug}${item.product.fileKey.slice(item.product.fileKey.lastIndexOf("."))}`
  );

  res.json({ url, expiresInSeconds: 60 });
});