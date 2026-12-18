import type { Request, Response } from "express";
import { createProductSchema, productIdSchema } from "../schemas/products.js";
import { attachProductFile, createProduct, findActiveProduct, listActiveProducts } from "../services/productService.js";

export async function list(_req: Request, res: Response) { return res.json(await listActiveProducts()); }

export async function getBySlug(req: Request, res: Response) {
  const product = await findActiveProduct(String(req.params.slug));
  if (!product) return res.status(404).json({ error: "Not Found" });
  return res.json(product);
}

export async function create(req: Request, res: Response) {
  const parsed = createProductSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ errors: parsed.error.flatten() });
  try { return res.status(201).json(await createProduct(parsed.data)); }
  catch (error: any) { if (error.code === "P2002") return res.status(409).json({ error: "Slug already exists" }); throw error; }
}

export async function upload(req: Request, res: Response) {
  if (!req.file) return res.status(400).json({ error: "No file uploaded" });
  const parsed = productIdSchema.safeParse(req.params);
  if (!parsed.success) return res.status(400).json({ error: "Invalid id" });
  const fileKey = await attachProductFile(parsed.data.id, req.file);
  if (!fileKey) return res.status(404).json({ error: "Product not found" });
  return res.json({ ok: true, fileKey });
}

