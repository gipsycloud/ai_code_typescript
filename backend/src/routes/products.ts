import { Router } from "express";
import multer from "multer";
import { create, getBySlug, list, upload } from "../controllers/productController.js";
import { requireAdmin, requireAuth } from "../middleware/auth.js";
const fileUpload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 100 * 1024 * 1024 } });
export const productsRouter = Router();
productsRouter.get("/", list);
productsRouter.get("/:slug", getBySlug);
productsRouter.post("/", requireAuth, create);
productsRouter.post("/:id/file", requireAuth, requireAdmin, fileUpload.single("file"), upload);

