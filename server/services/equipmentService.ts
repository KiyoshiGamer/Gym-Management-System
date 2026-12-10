import type {
  CreateEquipmentInput,
  EquipmentCondition,
  EquipmentErrorResponse,
  EquipmentListResponse,
  EquipmentMutationResponse,
  EquipmentStatus,
  UpdateEquipmentInput,
} from "../../shared/types/equipment";
import {
  createEquipment,
  deleteEquipment,
  listEquipment,
  updateEquipment,
} from "../models/equipmentStore";

const VALID_STATUSES: EquipmentStatus[] = ["AVAILABLE", "MAINTENANCE", "OUT_OF_SERVICE"];
const VALID_CONDITIONS: EquipmentCondition[] = ["EXCELLENT", "GOOD", "FAIR", "NEEDS_REPAIR"];

type ServiceResult<T> =
  | { status: 200 | 201; body: T }
  | { status: 400 | 404 | 409; body: EquipmentErrorResponse };

export function getEquipmentList(): ServiceResult<EquipmentListResponse> {
  return {
    status: 200,
    body: {
      success: true,
      equipment: listEquipment(),
    },
  };
}

export function addEquipment(
  input: Partial<CreateEquipmentInput> | undefined
): ServiceResult<EquipmentMutationResponse> {
  const name = typeof input?.name === "string" ? input.name.trim() : "";
  const category = typeof input?.category === "string" ? input.category.trim() : "";
  const serialNumber = typeof input?.serialNumber === "string" ? input.serialNumber.trim() : "";
  const location = typeof input?.location === "string" ? input.location.trim() : "";
  const status = input?.status ?? "AVAILABLE";
  const condition = input?.condition ?? "EXCELLENT";

  if (!name) {
    return { status: 400, body: { success: false, error: "Equipment name is required" } };
  }
  if (!category) {
    return { status: 400, body: { success: false, error: "Category is required" } };
  }
  if (!serialNumber) {
    return { status: 400, body: { success: false, error: "Serial number is required" } };
  }
  if (!location) {
    return { status: 400, body: { success: false, error: "Location is required" } };
  }
  if (!VALID_STATUSES.includes(status)) {
    return { status: 400, body: { success: false, error: "Invalid equipment status" } };
  }
  if (!VALID_CONDITIONS.includes(condition)) {
    return { status: 400, body: { success: false, error: "Invalid equipment condition" } };
  }

  try {
    const equipment = createEquipment({
      name,
      category,
      serialNumber,
      location,
      status,
      condition,
      lastMaintenanceDate: input?.lastMaintenanceDate,
      nextMaintenanceDate: input?.nextMaintenanceDate,
    });
    return { status: 201, body: { success: true, equipment } };
  } catch (err: any) {
    if (err?.message === "SERIAL_EXISTS") {
      return {
        status: 409,
        body: { success: false, error: "Equipment with this serial number already exists" },
      };
    }
    throw err;
  }
}

export function editEquipment(
  id: string,
  input: Partial<UpdateEquipmentInput> | undefined
): ServiceResult<EquipmentMutationResponse> {
  if (!id.trim()) {
    return { status: 400, body: { success: false, error: "Equipment ID is required" } };
  }
  if (input?.name !== undefined && !input.name.trim()) {
    return { status: 400, body: { success: false, error: "Equipment name cannot be empty" } };
  }
  if (input?.category !== undefined && !input.category.trim()) {
    return { status: 400, body: { success: false, error: "Category cannot be empty" } };
  }
  if (input?.serialNumber !== undefined && !input.serialNumber.trim()) {
    return { status: 400, body: { success: false, error: "Serial number cannot be empty" } };
  }
  if (input?.location !== undefined && !input.location.trim()) {
    return { status: 400, body: { success: false, error: "Location cannot be empty" } };
  }
  if (input?.status !== undefined && !VALID_STATUSES.includes(input.status)) {
    return { status: 400, body: { success: false, error: "Invalid equipment status" } };
  }
  if (input?.condition !== undefined && !VALID_CONDITIONS.includes(input.condition)) {
    return { status: 400, body: { success: false, error: "Invalid equipment condition" } };
  }

  try {
    const equipment = updateEquipment(id, input ?? {});
    return { status: 200, body: { success: true, equipment } };
  } catch (err: any) {
    if (err?.message === "EQUIPMENT_NOT_FOUND") {
      return { status: 404, body: { success: false, error: "Equipment not found" } };
    }
    if (err?.message === "SERIAL_EXISTS") {
      return {
        status: 409,
        body: { success: false, error: "Equipment with this serial number already exists" },
      };
    }
    throw err;
  }
}

export function removeEquipment(id: string): ServiceResult<{ success: true }> {
  if (!deleteEquipment(id)) {
    return { status: 404, body: { success: false, error: "Equipment not found" } };
  }
  return { status: 200, body: { success: true } };
}
