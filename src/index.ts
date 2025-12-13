import "dotenv/config";
import express, { Request, Response } from "express";
import { defaultHeaders, port } from "./config";
import { initializeDatabaseAndExecutePendingMigrations } from "./database/client";
import { routesV1 } from "./routes";

const app = express();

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
  return res.send("OK");
});

app
  .listen(port, () => {
    console.log(`Server up on port: ${port}`);
    initializeDatabaseAndExecutePendingMigrations();
  })
  .on("error", (err) => {
    console.error("Failed to start the server:", err);
  });
