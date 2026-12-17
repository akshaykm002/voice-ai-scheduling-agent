import pino from "pino";
import { env } from "../../config/env.js";

const levelByEnvironment = {
  development: "debug",
  production: "info",
  test: "silent",
} as const;

const redactedFields = [
  "password",
  "*.password",
  "passphrase",
  "*.passphrase",
  "token",
  "*.token",
  "accessToken",
  "*.accessToken",
  "refreshToken",
  "*.refreshToken",
  "authToken",
  "*.authToken",
  "apiKey",
  "*.apiKey",
  "api_key",
  "*.api_key",
  "secret",
  "*.secret",
  "clientSecret",
  "*.clientSecret",
  "client_secret",
  "*.client_secret",
  "authorization",
  "*.authorization",
  "cookie",
  "*.cookie",
  "set-cookie",
  "*.set-cookie",
  "req.headers.authorization",
  "req.headers.cookie",
  "req.headers.set-cookie",
];

export const logger = pino({
  level: levelByEnvironment[env.NODE_ENV],
  redact: {
    paths: redactedFields,
    censor: "[REDACTED]",
  },
  ...(env.NODE_ENV === "development"
    ? {
        transport: {
          target: "pino-pretty",
        },
      }
    : {}),
});
