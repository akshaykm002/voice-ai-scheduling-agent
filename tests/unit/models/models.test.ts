import mongoose from "mongoose";
import { describe, expect, it } from "vitest";
import { Appointment } from "../../../src/modules/appointments/appointment.model.js";
import { Conversation } from "../../../src/modules/conversations/conversation.model.js";
import { Escalation } from "../../../src/modules/escalations/escalation.model.js";
import { IdempotencyRecord } from "../../../src/modules/idempotency/idempotency-record.model.js";
import { Patient } from "../../../src/modules/patients/patient.model.js";

describe("core Mongoose models", () => {
  it("requires patient date of birth and keeps phone lookup non-unique", async () => {
    const patient = new Patient({
      firstName: "Avery",
      lastName: "Stone",
      phone: "+1-555-0101",
    });

    const patientValidation = await patient
      .validate()
      .catch((error: unknown) => error);
    expect(patientValidation).toMatchObject({
      errors: { dateOfBirth: expect.anything() },
    });
    expect(
      Patient.schema.indexes().find(([fields]) => fields.phone === 1)?.[1].unique,
    ).not.toBe(true);

    const validPatient = new Patient({
      firstName: "Avery",
      lastName: "Stone",
      phone: "+1-555-0101",
      dateOfBirth: new Date("1980-01-01"),
    });
    expect(validPatient.isActive).toBe(true);
  });

  it("validates appointment status and positive integer duration", async () => {
    const appointment = new Appointment({
      patientId: new mongoose.Types.ObjectId(),
      doctorId: new mongoose.Types.ObjectId(),
      department: "Cardiology",
      appointmentDate: new Date("2030-01-01T10:00:00Z"),
      durationMinutes: 0,
      status: "PENDING",
    });
    const fractionalDuration = new Appointment({
      patientId: new mongoose.Types.ObjectId(),
      doctorId: new mongoose.Types.ObjectId(),
      department: "Cardiology",
      appointmentDate: new Date("2030-01-01T10:00:00Z"),
      durationMinutes: 30.5,
    });
    const validationError = await appointment
      .validate()
      .catch((error: unknown) => error);

    expect(validationError).toMatchObject({
      errors: {
        durationMinutes: expect.anything(),
        status: expect.anything(),
      },
    });
    const fractionalValidation = await fractionalDuration
      .validate()
      .catch((error: unknown) => error);
    expect(fractionalValidation).toMatchObject({
      errors: { durationMinutes: expect.anything() },
    });
    expect(new Appointment().status).toBe("CONFIRMED");
    expect(Appointment.schema.path("patientId").options.ref).toBe("Patient");
    expect(Appointment.schema.path("rescheduledFrom").options.ref).toBe(
      "Appointment",
    );
  });

  it("validates conversation message roles and initializes activity defaults", async () => {
    const conversation = new Conversation({
      messages: [
        { role: "patient", content: "Hello" },
        { role: "assistant", content: "   " },
      ],
    });

    const validationError = await conversation
      .validate()
      .catch((error: unknown) => error);

    expect(validationError).toMatchObject({
      errors: {
        "messages.0.role": expect.anything(),
        "messages.1.content": expect.anything(),
      },
    });
    expect(new Conversation().status).toBe("ACTIVE");
    expect(new Conversation().messages).toHaveLength(0);
    expect(new Conversation().startedAt).toBeInstanceOf(Date);
    expect(new Conversation().lastActivityAt).toBeInstanceOf(Date);
    expect(Conversation.schema.path("patientId").options.ref).toBe("Patient");
  });

  it("validates escalation enums and has a unique idempotency key index", async () => {
    const escalation = new Escalation({
      conversationId: new mongoose.Types.ObjectId(),
      reason: "Scheduling issue",
      description: "Unable to confirm the requested time",
      idempotencyKey: "escalation-1",
      status: "PENDING",
    });

    const validationError = await escalation
      .validate()
      .catch((error: unknown) => error);

    expect(validationError).toMatchObject({
      errors: { status: expect.anything() },
    });
    expect(new Escalation().status).toBe("OPEN");
    expect(new Escalation().priority).toBe("MEDIUM");
    expect(
      Escalation.schema.indexes().find(
        ([fields]) => fields.idempotencyKey === 1,
      )?.[1].unique,
    ).toBe(true);
    expect(Escalation.schema.path("conversationId").options.ref).toBe(
      "Conversation",
    );

    const missingKey = new Escalation({
      conversationId: new mongoose.Types.ObjectId(),
      reason: "Scheduling issue",
      description: "Unable to confirm the requested time",
    });
    const missingKeyValidation = await missingKey
      .validate()
      .catch((error: unknown) => error);
    expect(missingKeyValidation).toMatchObject({
      errors: { idempotencyKey: expect.anything() },
    });
  });

  it("validates idempotency operation and uniquely indexes the key", async () => {
    const record = new IdempotencyRecord({
      idempotencyKey: "request-1",
      operation: "UPDATE",
      requestHash: "hash",
    });

    const validationError = await record
      .validate()
      .catch((error: unknown) => error);

    expect(validationError).toMatchObject({
      errors: { operation: expect.anything() },
    });
    expect(new IdempotencyRecord().status).toBe("PROCESSING");
    expect(
      IdempotencyRecord.schema.indexes().find(
        ([fields]) => fields.idempotencyKey === 1,
      )?.[1].unique,
    ).toBe(true);

    const missingKey = new IdempotencyRecord({
      operation: "BOOK",
      requestHash: "hash",
    });
    const missingKeyValidation = await missingKey
      .validate()
      .catch((error: unknown) => error);
    expect(missingKeyValidation).toMatchObject({
      errors: { idempotencyKey: expect.anything() },
    });
  });

  it("enables timestamps on every model and declares appointment lookup indexes", () => {
    const models = [
      Patient,
      Appointment,
      Conversation,
      Escalation,
      IdempotencyRecord,
    ];

    for (const model of models) {
      expect(model.schema.options.timestamps).toBe(true);
    }

    const appointmentIndexes = Appointment.schema.indexes().map(([fields]) => fields);
    expect(appointmentIndexes).toContainEqual({
      patientId: 1,
      appointmentDate: 1,
    });
    expect(appointmentIndexes).toContainEqual({
      doctorId: 1,
      appointmentDate: 1,
    });
  });
});
