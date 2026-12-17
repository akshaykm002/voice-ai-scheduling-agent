import mongoose, { Schema } from "mongoose";

const idempotencyOperations = ["BOOK", "CANCEL", "RESCHEDULE"] as const;
const idempotencyStatuses = ["PROCESSING", "COMPLETED", "FAILED"] as const;

const idempotencyRecordSchema = new Schema(
  {
    idempotencyKey: { type: String, required: true, trim: true },
    operation: {
      type: String,
      enum: idempotencyOperations,
      required: true,
    },
    requestHash: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: idempotencyStatuses,
      required: true,
      default: "PROCESSING",
    },
    resourceId: { type: Schema.Types.ObjectId },
    response: { type: Schema.Types.Mixed },
  },
  { timestamps: true, strict: true },
);

idempotencyRecordSchema.index({ idempotencyKey: 1 }, { unique: true });

export const IdempotencyRecord =
  mongoose.models.IdempotencyRecord ??
  mongoose.model("IdempotencyRecord", idempotencyRecordSchema);
