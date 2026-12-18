import type { Request, Response } from "express";
import { orderItemIdSchema } from "../schemas/downloads.js";
import { getDownloadUrl } from "../services/downloadService.js";

export async function download(req: Request, res: Response) {
  const parsed = orderItemIdSchema.safeParse(req.params);
  if (!parsed.success) return res.status(400).json({ error: "Invalid id" });
  const url = await getDownloadUrl(parsed.data.orderItemId, req.user!.sub);
  if (!url) return res.status(404).json({ error: "Not found" });
  return res.json({ url, expiresInSeconds: 60 });
}

