import request from "supertest";
import { app } from "..";
import { dbClient, initializeDatabaseAndExecutePendingMigrations } from "../database/client";

describe("Basic API checks", () => {
  beforeAll(async () => {
    await initializeDatabaseAndExecutePendingMigrations();
  });

  afterAll(async () => {
    await dbClient.destroy();
  });

  it("Health check", async () => {
    const response = await request(app).get("/health").send();
    expect(response.statusCode).toBe(200);
    expect(response.body.message).toMatch("OK");
    expect(response.body.databaseReady).toBeTruthy();
    expect(response.body.responseTime).toBeTruthy();
    expect(response.body.timestamp).toBeTruthy();
    expect(response.body.uptime).toBeTruthy();
  });
});
