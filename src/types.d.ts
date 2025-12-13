declare namespace NodeJS {
  export interface ProcessEnv {
    PORT: string | undefined;
    NODE_ENV: string | undefined;
    DB_CONNECTION_URL: string | undefined;
    DB_POOL_SIZE: string | undefined;
    DB_CONNECTION_TIMEOUT_SECS: string | undefined;
    SKIP_DB_MIGRATIONS: string | undefined;
    JWT_SECRET_KEY: string | undefined;
    ALLOWED_ORIGINS: string | undefined;
    LOG_LEVEL: string | undefined;
  }
}
