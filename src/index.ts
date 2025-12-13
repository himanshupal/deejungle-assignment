import "dotenv/config";
import express, { Request, Response } from "express";
import { port } from "./config";
import { initializeDatabaseAndExecutePendingMigrations } from "./database/client";
import { routesV1 } from "./routes";

const app = express();

// Middleware to parse json body
app.use(express.json({ limit: "1MB" }));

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
