import { z } from "zod";

export const productIdSchema = z.object({ id: z.string().min(1) });

export const createProductSchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1).regex(/^[a-z0-9-]+$/),
  description: z.string().min(1),
  priceCents: z.number().int().positive(),
  currency: z.string().length(3).default("USD"),
});

