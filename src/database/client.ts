import "dotenv/config";
import { join } from "node:path";
import { DataSource } from "typeorm";
import { databaseConfig, skipDatabaseMigration } from "../config";
import { logger } from "../logger";

export const dbClient = new DataSource({
  type: "mysql",
  url: databaseConfig.connectionURL,
  poolSize: databaseConfig.poolSize,
  connectTimeout: databaseConfig.connectionTimeoutMS,
  migrations: [join(__dirname, "migrations", "*.{js,ts}")],
  entities: [join(__dirname, "entities", "*.{js,ts}")],
  dropSchema: process.env.NODE_ENV === "test",
  migrationsTransactionMode: "each",
  synchronize: false,
});

export async function initializeDatabaseAndExecutePendingMigrations() {
  try {
    const client = await dbClient.initialize();
    if (skipDatabaseMigration) return;

    const ranMigrations = await client.runMigrations({ transaction: "each" });
    logger.info(`Executed ${ranMigrations.length} pending migrations`);
  } catch (err) {
    logger.error(err, "Failed to run migrations");
  }
}
