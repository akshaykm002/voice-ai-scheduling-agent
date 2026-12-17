import mongoose, { Schema } from "mongoose";

const conversationStatuses = ["ACTIVE", "COMPLETED", "ABANDONED"] as const;
const messageRoles = ["user", "assistant", "tool"] as const;

const isObjectValue = (value: unknown): boolean =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const messageSchema = new Schema(
  {
    role: { type: String, enum: messageRoles, required: true },
    content: { type: String, required: true, trim: true, minlength: 1 },
    timestamp: { type: Date, required: true, default: Date.now },
  },
  { _id: false, strict: true },
);

const conversationSchema = new Schema(
  {
    patientId: {
      type: Schema.Types.ObjectId,
      ref: "Patient",
    },
    messages: { type: [messageSchema], default: [] },
    intent: { type: String, trim: true },
    status: {
      type: String,
      enum: conversationStatuses,
      required: true,
      default: "ACTIVE",
    },
    bookingContext: {
      type: Schema.Types.Mixed,
      validate: {
        validator: (value: unknown) => value === undefined || isObjectValue(value),
        message: "Booking context must be an object",
      },
    },
    startedAt: { type: Date, required: true, default: Date.now },
    lastActivityAt: { type: Date, required: true, default: Date.now },
  },
  { timestamps: true, strict: true },
);

export const Conversation =
  mongoose.models.Conversation ??
  mongoose.model("Conversation", conversationSchema);
