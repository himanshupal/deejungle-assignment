import "dotenv/config";
import express, { Request, Response } from "express";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import pinoHTTP from "pino-http";
import swagger from "swagger-ui-express";
import { parse } from "yaml";
import { defaultHeaders, port } from "./config";
import { dbClient, initializeDatabaseAndExecutePendingMigrations } from "./database/client";
import { logger, loggerOptions } from "./logger";
import { routesV1 } from "./routes";

export const app = express();

// Middleware to parse json body
app.use(express.json({ limit: "1MB" }));

// Cors handling
app.use((req, res, next) => {
  Object.entries(defaultHeaders).forEach(([k, v]) => {
    res.setHeader(k, v);
  });
  if (req.method === "OPTIONS") {
    res.sendStatus(200);
  } else {
    next();
  }
});

app.use("/v1", routesV1);

// Health check endpoint
app.use("/health", (_: Request, res: Response) => {
  const start = process.hrtime.bigint();

  return res.json({
    message: "OK",
    timestamp: Date.now(),
    uptime: process.uptime(),
    databaseReady: dbClient.isInitialized,
    responseTime: `${(process.hrtime.bigint() - start).toString()}ns`,
  });
});

// API documentation UI Setup
app.use("/docs", swagger.serve, swagger.setup(parse(readFileSync(join(__dirname, "..", "api.doc.yml"), "utf8"))));

// Do not execute this when file is being imported somewhere, like in tests
if (require.main === module) {
  // Request logger
  app.use(pinoHTTP(loggerOptions));

  const server = app
    .listen(port, "0.0.0.0", () => {
      logger.info(`Server up on port: ${port}`);
      initializeDatabaseAndExecutePendingMigrations();
    })
    .on("error", (err) => {
      logger.error(err, "Failed to start the server");
    });

  process.on("SIGTERM", () => {
    logger.debug("SIGTERM signal received: closing HTTP server");
    server.close(() => {
      logger.info(new Date(), "Server shutdown!");
    });
  });
}
