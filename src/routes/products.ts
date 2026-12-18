import { Router } from 'express';
import { z } from 'zod';
import prisma  from "../lib/prisma";
import { requireAuth, requireAdmin } from "../middleware/auth";
import multer from "multer";
import { uploadFile } from "../lib/storage";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 100 * 1024 * 1024 },
})

export const productsRouter = Router();

const createProductSchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1).regex(/^[a-z0-9-]+$/),
  description: z.string().min(1),
  priceCents: z.number().int().positive(),
  currency: z.string().length(3).default("USD"),
});

productsRouter.get("/", async(_req, res) => {
  const products = await prisma.product.findMany({
    where: { isActive: true},
    orderBy: { createdAt: "desc"},
    select: {
      id: true, name: true, slug: true,
      description: true, priceCents: true, currency: true,
    },
  });
  res.json(products);
});

productsRouter.get("/:slug", async(req, res) => {
  const product = await prisma.product.findFirst({
    where: { slug: req.params.slug, isActive: true },
    select: {
      id: true, name: true, slug: true,
      description: true, priceCents: true, currency: true,
    },
  });
  if(!product) return res.status(404).json({ error: "Not Found"});
  res.json(product);
});

productsRouter.post("/",requireAuth, async(req, res) => {
  const parsed = createProductSchema.safeParse(req.body);
  if(!parsed.success) {
    return res.status(404).json({ error: parsed.error.flatten() });
  }
  try {
    const product = await prisma.product.create({ data: parsed.data });
    res.status(201).json(product);
  } catch (e: any) {
    if (e.code == "P2002") {
      return res.status(409).json({ error: "Slug already exists"});
    }
    throw e;
  }
});

productsRouter.post(
  "/:id/file",
  requireAuth,
  requireAdmin,
  upload.single("file"),
  async (req, res) => {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });
    const { id } = z.object({ id: z.string().min(1) }).parse(req.params);
    const product = await prisma.product.findUnique({ where: { id } });

    if(!product) return res.status(400).json({ error: "Prouct not found"});

    const ext = req.file.originalname.includes(".")
            ? req.file.originalname.slice(req.file.originalname.lastIndexOf(".")).toLowerCase()
            : "";

    const fileKey = `product/${product.id}/${Date.now()}${ext}`;
    
    await uploadFile(fileKey, req.file.buffer, req.file.mimetype || "application/octet-stream");
    await prisma.product.update({ where: {id: product.id}, data: {fileKey}});

    res.json({ ok: true, fileKey});
  }
)
