import mongoose, { Schema } from "mongoose";

const isObjectValue = (value: unknown): boolean =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const patientSchema = new Schema(
  {
    firstName: { type: String, required: true, trim: true },
    middleName: { type: String, trim: true },
    lastName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    alternatePhone: { type: String, trim: true },
    email: { type: String, lowercase: true, trim: true },
    dateOfBirth: { type: Date, required: true },
    address: {
      type: Schema.Types.Mixed,
      validate: {
        validator: (value: unknown) => value === undefined || isObjectValue(value),
        message: "Address must be an object",
      },
    },
    isActive: { type: Boolean, required: true, default: true },
  },
  { timestamps: true, strict: true },
);

patientSchema.index({ phone: 1 });
patientSchema.index({ email: 1 });
patientSchema.index({ lastName: 1, firstName: 1 });

export const Patient =
  mongoose.models.Patient ?? mongoose.model("Patient", patientSchema);
