import type {
  SettingsErrorResponse,
  SettingsResponse,
  UpdateGymSettingsRequest,
} from "../../shared/types/settings";
import { getSettings, resetSettingsStore, saveSettings } from "../models/settingsStore";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VALID_CURRENCIES = ["USD", "EUR", "GBP"] as const;

type ServiceResult =
  | { status: 200; body: SettingsResponse }
  | { status: 400; body: SettingsErrorResponse };

export function fetchGymSettings(): ServiceResult {
  return {
    status: 200,
    body: {
      success: true,
      settings: getSettings(),
    },
  };
}

export function updateGymSettings(
  input: Partial<UpdateGymSettingsRequest> | undefined
): ServiceResult {
  if (!input || typeof input !== "object") {
    return { status: 400, body: { success: false, error: "Invalid settings payload" } };
  }

  if (input.gymName !== undefined && !input.gymName.trim()) {
    return { status: 400, body: { success: false, error: "Gym name cannot be empty" } };
  }
  if (input.contactEmail !== undefined && !EMAIL_PATTERN.test(input.contactEmail.trim())) {
    return { status: 400, body: { success: false, error: "A valid contact email is required" } };
  }
  if (input.contactPhone !== undefined && !input.contactPhone.trim()) {
    return { status: 400, body: { success: false, error: "Contact phone cannot be empty" } };
  }
  if (
    input.currency !== undefined &&
    !(VALID_CURRENCIES as readonly string[]).includes(input.currency)
  ) {
    return { status: 400, body: { success: false, error: "Unsupported currency" } };
  }
  if (input.maxFloorCapacity !== undefined) {
    const cap = Number(input.maxFloorCapacity);
    if (!Number.isInteger(cap) || cap < 10 || cap > 5000) {
      return {
        status: 400,
        body: { success: false, error: "Max floor capacity must be an integer between 10 and 5000" },
      };
    }
  }

  const updated = saveSettings(input);
  return {
    status: 200,
    body: {
      success: true,
      settings: updated,
    },
  };
}

export function restoreDefaultSettings(): ServiceResult {
  return {
    status: 200,
    body: {
      success: true,
      settings: resetSettingsStore(),
    },
  };
}
