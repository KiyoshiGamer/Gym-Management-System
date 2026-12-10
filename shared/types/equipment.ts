export type EquipmentStatus = "AVAILABLE" | "MAINTENANCE" | "OUT_OF_SERVICE";
export type EquipmentCondition = "EXCELLENT" | "GOOD" | "FAIR" | "NEEDS_REPAIR";

export interface Equipment {
  id: string;
  name: string;
  category: string;
  serialNumber: string;
  location: string;
  status: EquipmentStatus;
  condition: EquipmentCondition;
  lastMaintenanceDate: string;
  nextMaintenanceDate: string;
  updatedAt: string;
}

export interface CreateEquipmentInput {
  name: string;
  category: string;
  serialNumber: string;
  location: string;
  status?: EquipmentStatus;
  condition?: EquipmentCondition;
  lastMaintenanceDate?: string;
  nextMaintenanceDate?: string;
}

export interface UpdateEquipmentInput {
  name?: string;
  category?: string;
  serialNumber?: string;
  location?: string;
  status?: EquipmentStatus;
  condition?: EquipmentCondition;
  lastMaintenanceDate?: string;
  nextMaintenanceDate?: string;
}

export interface EquipmentListResponse {
  success: true;
  equipment: Equipment[];
}

export interface EquipmentMutationResponse {
  success: true;
  equipment: Equipment;
}

export interface EquipmentErrorResponse {
  success: false;
  error: string;
}
