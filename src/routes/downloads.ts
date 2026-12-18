import { Router } from "express";
import { download } from "../controllers/downloadController.js";
import { requireAuth } from "../middleware/auth.js";
export const downloadsRouter = Router();
downloadsRouter.get("/:orderItemId", requireAuth, download);

