import pino, { type Logger } from "pino";

const isDev = process.env.NODE_ENV !== "production";

/**
 * Centralized structured JSON logger.
 * Use `withContext` / `logger.child` to attach request_id, site_id and user_id.
 */
export const logger: Logger = pino({
  level: process.env.LOG_LEVEL ?? (isDev ? "debug" : "info"),
  base: { service: "simplysite" },
  timestamp: pino.stdTimeFunctions.isoTime,
  redact: {
    paths: ["passwordHash", "*.passwordHash", "req.headers.authorization", "req.headers.cookie"],
    censor: "[REDACTED]",
  },
  // pino-pretty uses worker threads, so only enable it for plain Node dev runs.
  ...(isDev && process.env.NEXT_RUNTIME !== "edge" && process.env.LOG_PRETTY === "1"
    ? { transport: { target: "pino-pretty", options: { colorize: true } } }
    : {}),
});

export interface LogContext {
  request_id?: string;
  site_id?: string;
  user_id?: string;
}

export function withContext(context: LogContext): Logger {
  return logger.child(context);
}
