import type {
  CreateTrainerInput,
  DayOfWeek,
  TrainerAvailabilitySlot,
  TrainerErrorResponse,
  TrainerListResponse,
  TrainerMutationResponse,
  TrainerStatus,
  UpdateTrainerInput,
} from "../../shared/types/trainers";
import {
  createTrainer,
  deleteTrainer,
  getTrainerById,
  listTrainers,
  updateTrainer,
} from "../models/trainerStore";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VALID_STATUSES: TrainerStatus[] = ["ACTIVE", "ON_LEAVE", "INACTIVE"];
const VALID_DAYS: DayOfWeek[] = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

type ServiceResult<T> =
  | { status: 200 | 201; body: T }
  | { status: 400 | 404 | 409; body: TrainerErrorResponse };

function validateExtendedFields(
  input: Partial<CreateTrainerInput | UpdateTrainerInput> | undefined
): string | null {
  if (!input) return null;

  if (input.hourlyRate !== undefined) {
    const rate = Number(input.hourlyRate);
    if (!Number.isFinite(rate) || rate <= 0 || rate > 1000) {
      return "Hourly rate must be between 1 and 1000";
    }
  }

  if (input.rating !== undefined) {
    const rating = Number(input.rating);
    if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
      return "Rating must be between 1 and 5";
    }
  }

  if (input.certifications !== undefined) {
    if (
      !Array.isArray(input.certifications) ||
      !input.certifications.every((c) => typeof c === "string")
    ) {
      return "Certifications must be a list of strings";
    }
  }

  if (input.availability !== undefined) {
    if (!Array.isArray(input.availability)) {
      return "Availability must be an array of schedule slots";
    }
    for (const slot of input.availability as TrainerAvailabilitySlot[]) {
      if (
        !slot ||
        !VALID_DAYS.includes(slot.day) ||
        typeof slot.startTime !== "string" ||
        typeof slot.endTime !== "string" ||
        typeof slot.available !== "boolean"
      ) {
        return "Invalid availability slot format";
      }
    }
  }

  return null;
}

export function getTrainers(): ServiceResult<TrainerListResponse> {
  return {
    status: 200,
    body: {
      success: true,
      trainers: listTrainers(),
    },
  };
}

export function getTrainerDetail(id: string): ServiceResult<TrainerMutationResponse> {
  const trainer = getTrainerById(id);
  if (!trainer) {
    return { status: 404, body: { success: false, error: "Trainer not found" } };
  }
  return { status: 200, body: { success: true, trainer } };
}

export function addTrainer(
  input: Partial<CreateTrainerInput> | undefined
): ServiceResult<TrainerMutationResponse> {
  const name = typeof input?.name === "string" ? input.name.trim() : "";
  const email = typeof input?.email === "string" ? input.email.trim() : "";
  const phone = typeof input?.phone === "string" ? input.phone.trim() : "";
  const specialty = typeof input?.specialty === "string" ? input.specialty.trim() : "";
  const status = input?.status ?? "ACTIVE";

  if (!name) {
    return { status: 400, body: { success: false, error: "Trainer name is required" } };
  }
  if (!email || !EMAIL_PATTERN.test(email)) {
    return { status: 400, body: { success: false, error: "A valid email address is required" } };
  }
  if (!phone) {
    return { status: 400, body: { success: false, error: "Phone number is required" } };
  }
  if (!specialty) {
    return { status: 400, body: { success: false, error: "Specialty is required" } };
  }
  if (!VALID_STATUSES.includes(status)) {
    return { status: 400, body: { success: false, error: "Invalid trainer status" } };
  }

  const extendedError = validateExtendedFields(input);
  if (extendedError) {
    return { status: 400, body: { success: false, error: extendedError } };
  }

  try {
    const trainer = createTrainer({
      name,
      email,
      phone,
      specialty,
      certifications: input?.certifications,
      hourlyRate: input?.hourlyRate,
      rating: input?.rating,
      availability: input?.availability,
      status,
      hireDate: input?.hireDate,
    });
    return { status: 201, body: { success: true, trainer } };
  } catch (err: any) {
    if (err?.message === "EMAIL_EXISTS") {
      return {
        status: 409,
        body: { success: false, error: "A trainer with this email already exists" },
      };
    }
    throw err;
  }
}

export function editTrainer(
  id: string,
  input: Partial<UpdateTrainerInput> | undefined
): ServiceResult<TrainerMutationResponse> {
  if (!id.trim()) {
    return { status: 400, body: { success: false, error: "Trainer ID is required" } };
  }
  if (input?.name !== undefined && !input.name.trim()) {
    return { status: 400, body: { success: false, error: "Trainer name cannot be empty" } };
  }
  if (input?.email !== undefined && !EMAIL_PATTERN.test(input.email.trim())) {
    return { status: 400, body: { success: false, error: "A valid email address is required" } };
  }
  if (input?.phone !== undefined && !input.phone.trim()) {
    return { status: 400, body: { success: false, error: "Phone number cannot be empty" } };
  }
  if (input?.specialty !== undefined && !input.specialty.trim()) {
    return { status: 400, body: { success: false, error: "Specialty cannot be empty" } };
  }
  if (input?.status !== undefined && !VALID_STATUSES.includes(input.status)) {
    return { status: 400, body: { success: false, error: "Invalid trainer status" } };
  }

  const extendedError = validateExtendedFields(input);
  if (extendedError) {
    return { status: 400, body: { success: false, error: extendedError } };
  }

  try {
    const trainer = updateTrainer(id, input ?? {});
    return { status: 200, body: { success: true, trainer } };
  } catch (err: any) {
    if (err?.message === "TRAINER_NOT_FOUND") {
      return { status: 404, body: { success: false, error: "Trainer not found" } };
    }
    if (err?.message === "EMAIL_EXISTS") {
      return {
        status: 409,
        body: { success: false, error: "A trainer with this email already exists" },
      };
    }
    throw err;
  }
}

export function removeTrainer(id: string): ServiceResult<{ success: true }> {
  if (!deleteTrainer(id)) {
    return { status: 404, body: { success: false, error: "Trainer not found" } };
  }
  return { status: 200, body: { success: true } };
}
