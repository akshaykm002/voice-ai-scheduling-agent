import mongoose, { Schema } from "mongoose";

const escalationStatuses = ["OPEN", "IN_PROGRESS", "RESOLVED"] as const;
const escalationPriorities = ["LOW", "MEDIUM", "HIGH"] as const;

const escalationSchema = new Schema(
  {
    patientId: {
      type: Schema.Types.ObjectId,
      ref: "Patient",
    },
    conversationId: {
      type: Schema.Types.ObjectId,
      ref: "Conversation",
      required: true,
    },
    reason: { type: String, required: true, trim: true, minlength: 1 },
    description: { type: String, required: true, trim: true, minlength: 1 },
    status: {
      type: String,
      enum: escalationStatuses,
      required: true,
      default: "OPEN",
    },
    priority: {
      type: String,
      enum: escalationPriorities,
      required: true,
      default: "MEDIUM",
    },
    idempotencyKey: { type: String, required: true, trim: true },
    assignedTo: { type: Schema.Types.ObjectId },
  },
  { timestamps: true, strict: true },
);

escalationSchema.index({ idempotencyKey: 1 }, { unique: true });

export const Escalation =
  mongoose.models.Escalation ?? mongoose.model("Escalation", escalationSchema);
