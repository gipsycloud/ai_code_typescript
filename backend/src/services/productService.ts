import type { Express } from "express";
import prisma from "../lib/prisma.js";
import { uploadFile } from "../lib/storage.js";

export function listActiveProducts() {
  return prisma.product.findMany({
    where: { isActive: true },
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, slug: true, description: true, priceCents: true, currency: true },
  });
}

export function findActiveProduct(slug: string) {
  return prisma.product.findFirst({
    where: { slug, isActive: true },
    select: { id: true, name: true, slug: true, description: true, priceCents: true, currency: true },
  });
}

export function createProduct(data: { name: string; slug: string; description: string; priceCents: number; currency: string }) {
  return prisma.product.create({ data });
}

export async function attachProductFile(id: string, file: Express.Multer.File) {
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) return null;

  const extension = file.originalname.includes(".")
    ? file.originalname.slice(file.originalname.lastIndexOf(".")).toLowerCase()
    : "";
  const fileKey = `product/${product.id}/${Date.now()}${extension}`;
  await uploadFile(fileKey, file.buffer, file.mimetype || "application/octet-stream");
  await prisma.product.update({ where: { id }, data: { fileKey } });
  return fileKey;
}

