import express from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import fs from "node:fs";
import path from "node:path";
import { authRouter } from "./routes/auth.js";
import { productsRouter } from "./routes/products.js";
import { ordersRouter } from "./routes/orders.js";
import { downloadsRouter } from "./routes/downloads.js";
import { logger } from "./lib/logger.js";
import { errorHandler } from "./middleware/errorHandler.js";
import "dotenv/config";

export function createApp() {
  const app = express();
  const frontendDist = path.resolve(process.cwd(), "web-dist");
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

  // In the production image, serve the Vite build from the same origin as the API.
  // The directory is absent during normal backend-only development.
  if (fs.existsSync(frontendDist)) {
    app.use(express.static(frontendDist));
    app.get(/^(?!\/api(?:\/|$)).*/, (_req, res) => {
      res.sendFile(path.join(frontendDist, "index.html"));
    });
  }

  app.use(errorHandler);
  return app;
}

