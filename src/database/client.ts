import "dotenv/config";
import { DataSource } from "typeorm";
import { databaseConfig, skipDatabaseMigration } from "../config";

export const dbClient = new DataSource({
  type: "mysql",
  url: databaseConfig.connectionURL,
  poolSize: databaseConfig.poolSize,
  connectTimeout: databaseConfig.connectionTimeoutMS,
  migrations: [`${__dirname}/migrations/*.{js,ts}`],
  entities: [`${__dirname}/entities/*.{js,ts}`],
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
