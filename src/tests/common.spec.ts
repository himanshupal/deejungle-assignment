import request from "supertest";
import { app } from "..";
import { dbClient, initializeDatabaseAndExecutePendingMigrations } from "../database/client";

describe("Basic API checks", () => {
  afterAll(async () => {
    await dbClient.destroy();
  });

  it("Health check", async () => {
    const response = await request(app).get("/health").send();
    expect(response.statusCode).toBe(200);
    expect(response.text).toBe("OK");
  });

  it("Database connection working", async () => {
    await initializeDatabaseAndExecutePendingMigrations();
    expect(dbClient.isInitialized).toBe(true);
  });
});
