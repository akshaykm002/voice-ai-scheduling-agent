import mongoose from "mongoose";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { connectDatabase, disconnectDatabase } from "../../../src/config/database.js";
import { logger } from "../../../src/shared/logger/index.js";

vi.mock("../../../src/config/env.js", () => ({
  env: {
    MONGODB_URI: "mongodb://user:secret@localhost:27017/test",
    NODE_ENV: "test",
  },
}));

describe("database connection module", () => {
  beforeEach(() => {
    vi.spyOn(mongoose, "connect").mockResolvedValue(mongoose);
    vi.spyOn(mongoose, "disconnect").mockResolvedValue(mongoose);
    vi.spyOn(logger, "info").mockImplementation(() => undefined);
    vi.spyOn(logger, "error").mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("connects with the validated MongoDB URI and logs success", async () => {
    await connectDatabase();

    expect(mongoose.connect).toHaveBeenCalledWith(
      "mongodb://user:secret@localhost:27017/test",
    );
    expect(logger.info).toHaveBeenCalledWith("MongoDB connected");
  });

  it("logs connection failures without exposing the URI and rejects safely", async () => {
    const uri = "mongodb://user:secret@localhost:27017/test";
    const connectionError = new Error(`Failed to connect to ${uri}`);
    vi.spyOn(mongoose, "connect").mockRejectedValue(connectionError);

    const connectionResult = await connectDatabase().catch((error: unknown) => error);

    expect(connectionResult).toBeInstanceOf(Error);
    if (connectionResult instanceof Error) {
      expect(connectionResult.message).toBe("MongoDB connection failed");
      expect(connectionResult.message).not.toContain(uri);
    }

    expect(logger.error).toHaveBeenCalledWith(
      { errorName: "Error" },
      "MongoDB connection failed",
    );
    expect(JSON.stringify(vi.mocked(logger.error).mock.calls)).not.toContain(uri);
  });

  it("disconnects through Mongoose", async () => {
    await disconnectDatabase();

    expect(mongoose.disconnect).toHaveBeenCalledOnce();
  });

  it("logs when the MongoDB connection is disconnected", () => {
    mongoose.connection.emit("disconnected");

    expect(logger.info).toHaveBeenCalledWith("MongoDB disconnected");
  });
});
