import pino, { type LoggerOptions } from "pino";

export const loggerOptions: LoggerOptions<never, boolean> = {
  level: process.env.LOG_LEVEL || "info",
  name: "task-api",
  transport: {
    targets: [
      // This should be disbaled in production, but since this is an assignment, keeping it as is
      {
        // https://getpino.io/#/docs/transports?id=notable-transports
        target: "pino-pretty",
        options: { colorize: true },
      },
    ],
  },
};

export const logger = pino(loggerOptions);
