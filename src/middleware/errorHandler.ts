import type { ErrorRequestHandler } from "express";
import { logger } from "../lib/logger.js";

export const errorHandler: ErrorRequestHandler = (error, req, res, next) => {
  logger.error("Unhandled application error", error, { method: req.method, path: req.path });
  if (res.headersSent) return next(error);
  res.status(500).json({ error: "Internal server error" });
};

