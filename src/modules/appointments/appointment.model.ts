import mongoose, { Schema } from "mongoose";

const appointmentStatuses = [
  "CONFIRMED",
  "CANCELLED",
  "RESCHEDULED",
  "COMPLETED",
  "NO_SHOW",
] as const;

const appointmentSchema = new Schema(
  {
    patientId: {
      type: Schema.Types.ObjectId,
      ref: "Patient",
      required: true,
    },
    doctorId: { type: Schema.Types.ObjectId, required: true },
    department: { type: String, required: true, trim: true },
    appointmentDate: { type: Date, required: true },
    durationMinutes: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isInteger,
        message: "Duration must be a whole number of minutes",
      },
    },
    status: {
      type: String,
      enum: appointmentStatuses,
      required: true,
      default: "CONFIRMED",
    },
    reason: { type: String, trim: true },
    rescheduledFrom: {
      type: Schema.Types.ObjectId,
      ref: "Appointment",
    },
  },
  { timestamps: true, strict: true },
);

appointmentSchema.index({ patientId: 1, appointmentDate: 1 });
appointmentSchema.index({ doctorId: 1, appointmentDate: 1 });

export const Appointment =
  mongoose.models.Appointment ?? mongoose.model("Appointment", appointmentSchema);
