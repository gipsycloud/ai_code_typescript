import "dotenv/config";
import { createApp } from "./app.js";
import prisma from "./lib/prisma.js";
import { logger } from "./lib/logger.js";

const port = Number(process.env.PORT) || 3000;
const app = createApp();

async function startServer() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");
  await prisma.$connect();
  logger.info("Database connected");
  app.listen(port, () => logger.info("Server listening", { port }));
}

startServer().catch(async (error: unknown) => {
  logger.error("Server startup failed", error);
  await prisma.$disconnect().catch((disconnectError) => logger.error("Database disconnect failed after startup error", disconnectError));
  process.exitCode = 1;
});

