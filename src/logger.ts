import pino, { type LoggerOptions } from "pino";

export const loggerOptions: LoggerOptions<never, boolean> = {
  level: process.env.LOG_LEVEL,
  name: "task-api",
  transport: {
    targets: [
      {
        // https://getpino.io/#/docs/transports?id=notable-transports
        target: "pino-pretty",
        options: { colorize: true },
      },
    ],
  },
};

export const logger = pino(loggerOptions);
