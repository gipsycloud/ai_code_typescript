import express from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { authRouter } from "./routes/auth.js";
import { productsRouter } from "./routes/products.js";
import { ordersRouter } from "./routes/orders.js";
import { downloadsRouter } from "./routes/downloads.js";
import { logger } from "./lib/logger.js";
import { errorHandler } from "./middleware/errorHandler.js";

export function createApp() {
  const app = express();
  app.use((req, res, next) => {
    const startedAt = Date.now();
    res.on("finish", () => logger.info("HTTP request", { method: req.method, path: req.path, status: res.statusCode, durationMs: Date.now() - startedAt }));
    next();
  });
  app.use(helmet());
  app.use(cors({ origin: process.env.FRONTEND_URL }));
  app.use(express.json());
  app.use("/api/auth", rateLimit({ windowMs: 15 * 60 * 1000, limit: 50 }), authRouter);
  app.get("/health", (_req, res) => res.json({ ok: true }));
  app.use("/api/products", productsRouter);
  app.use("/api/orders", ordersRouter);
  app.use("/api/downloads", downloadsRouter);
  app.use(errorHandler);
  return app;
}

