export const port = Number(process.env.PORT) || 80;

const databaseTimeoutSeconds = Number(process.env.DB_CONNECTION_TIMEOUT_SECS) || 60;

const skipMigrationValuePresent = process.env.SKIP_DB_MIGRATIONS;
export const skipDatabaseMigration = !skipMigrationValuePresent || ["1", "true"].includes(skipMigrationValuePresent);

export const databaseConfig = {
  connectionURL: process.env.DB_CONNECTION_URL!,
  poolSize: Number(process.env.DB_POOL_SIZE) || 100,
  connectionTimeoutMS: databaseTimeoutSeconds * 1000,
};

export const defaultHeaders = {
  "Access-Control-Max-Age": 86400,
  "Access-Control-Allow-Credentials": "false",
  "Access-Control-Allow-Methods": "OPTIONS,GET,PUT,POST,DELETE",
  "Access-Control-Allow-Origin": process.env.ALLOWED_ORIGINS || "*",
};
