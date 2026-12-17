import mongoose from "mongoose";
import { env } from "./env.js";
import { logger } from "../shared/logger/index.js";

mongoose.connection.on("disconnected", () => {
  logger.info("MongoDB disconnected");
});

export async function connectDatabase(): Promise<void> {
  try {
    await mongoose.connect(env.MONGODB_URI);
    logger.info("MongoDB connected");
  } catch (error) {
    logger.error(
      { errorName: error instanceof Error ? error.name : "UnknownError" },
      "MongoDB connection failed",
    );
    throw new Error("MongoDB connection failed");
  }
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
}
