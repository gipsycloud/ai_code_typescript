import { Router } from "express";
import { checkout, list } from "../controllers/orderController.js";
import { requireAuth } from "../middleware/auth.js";
export const ordersRouter = Router();
ordersRouter.post("/checkout", requireAuth, checkout);
ordersRouter.get("/", requireAuth, list);

