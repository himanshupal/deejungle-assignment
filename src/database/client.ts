import "dotenv/config";
import { join } from "node:path";
import { DataSource } from "typeorm";
import { databaseConfig, skipDatabaseMigration } from "../config";

export const dbClient = new DataSource({
  type: "mysql",
  url: databaseConfig.connectionURL,
  poolSize: databaseConfig.poolSize,
  connectTimeout: databaseConfig.connectionTimeoutMS,
  migrations: [join(__dirname, "migrations", "*.{js,ts}")],
  entities: [join(__dirname, "entities", "*.{js,ts}")],
  migrationsTransactionMode: "each",
  synchronize: false,
});

export async function initializeDatabaseAndExecutePendingMigrations() {
  try {
    const client = await dbClient.initialize();
    if (skipDatabaseMigration) return;

    const ranMigrations = await client.runMigrations({ transaction: "each" });
    console.log(`Executed ${ranMigrations.length} pending migrations`);
  } catch (err) {
    console.error("Failed to run migrations due to:", err);
  }
}
