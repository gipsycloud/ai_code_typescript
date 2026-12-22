import prisma from "../lib/prisma.js";
import { createDownloadUrl } from "../lib/storage.js";

export async function getDownloadUrl(orderItemId: string, userId: string) {
  const item = await prisma.orderItem.findFirst({ where: { id: orderItemId, order: { userId, status: "PAID" } }, include: { product: true } });
  if (!item || !item.product.fileKey) return null;
  const extension = item.product.fileKey.slice(item.product.fileKey.lastIndexOf("."));
  return createDownloadUrl(item.product.fileKey, `${item.product.slug}${extension}`);
}

