import type {
  CreateEquipmentInput,
  Equipment,
  UpdateEquipmentInput,
} from "../../shared/types/equipment";

const initialEquipment: () => Equipment[] = () => {
  const now = "2026-12-01T08:00:00.000Z";
  return [
    {
      id: "eqp_01",
      name: "Commercial Treadmill X9",
      category: "Cardio",
      serialNumber: "IP-TRD-1001",
      location: "Cardio Deck",
      status: "AVAILABLE",
      condition: "EXCELLENT",
      lastMaintenanceDate: "2026-11-10",
      nextMaintenanceDate: "2027-02-10",
      updatedAt: now,
    },
    {
      id: "eqp_02",
      name: "Olympic Power Rack #2",
      category: "Strength",
      serialNumber: "IP-RCK-2042",
      location: "Strength Turf",
      status: "AVAILABLE",
      condition: "GOOD",
      lastMaintenanceDate: "2026-10-18",
      nextMaintenanceDate: "2027-01-18",
      updatedAt: now,
    },
    {
      id: "eqp_03",
      name: "Concept2 RowErg",
      category: "Cardio",
      serialNumber: "IP-ROW-3015",
      location: "Studio A",
      status: "MAINTENANCE",
      condition: "FAIR",
      lastMaintenanceDate: "2026-09-05",
      nextMaintenanceDate: "2026-12-10",
      updatedAt: now,
    },
    {
      id: "eqp_04",
      name: "Dual Cable Crossover",
      category: "Cable Machines",
      serialNumber: "IP-CBL-4088",
      location: "Main Floor",
      status: "OUT_OF_SERVICE",
      condition: "NEEDS_REPAIR",
      lastMaintenanceDate: "2026-08-12",
      nextMaintenanceDate: "2026-12-08",
      updatedAt: now,
    },
  ];
};

let equipmentList: Equipment[] = initialEquipment();

export function resetEquipmentStore(): void {
  equipmentList = initialEquipment();
}

export function listEquipment(): Equipment[] {
  return equipmentList.map((item) => ({ ...item }));
}

export function getEquipmentById(id: string): Equipment | undefined {
  const found = equipmentList.find((item) => item.id === id);
  return found ? { ...found } : undefined;
}

export function findEquipmentBySerial(serialNumber: string): Equipment | undefined {
  const normalized = serialNumber.trim().toLowerCase();
  if (!normalized) return undefined;
  const found = equipmentList.find((item) => item.serialNumber.toLowerCase() === normalized);
  return found ? { ...found } : undefined;
}

export function createEquipment(input: CreateEquipmentInput): Equipment {
  const trimmedSerial = input.serialNumber.trim();
  if (findEquipmentBySerial(trimmedSerial)) {
    throw new Error("SERIAL_EXISTS");
  }

  const now = new Date().toISOString();
  const today = now.slice(0, 10);
  const created: Equipment = {
    id: `eqp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    name: input.name.trim(),
    category: input.category.trim(),
    serialNumber: trimmedSerial,
    location: input.location.trim(),
    status: input.status ?? "AVAILABLE",
    condition: input.condition ?? "EXCELLENT",
    lastMaintenanceDate: input.lastMaintenanceDate?.trim() || today,
    nextMaintenanceDate: input.nextMaintenanceDate?.trim() || today,
    updatedAt: now,
  };

  equipmentList = [created, ...equipmentList];
  return { ...created };
}

export function updateEquipment(id: string, input: UpdateEquipmentInput): Equipment {
  const index = equipmentList.findIndex((item) => item.id === id);
  if (index === -1) {
    throw new Error("EQUIPMENT_NOT_FOUND");
  }

  const existing = equipmentList[index];
  const nextSerial =
    input.serialNumber !== undefined ? input.serialNumber.trim() : existing.serialNumber;
  if (nextSerial.toLowerCase() !== existing.serialNumber.toLowerCase()) {
    const duplicate = findEquipmentBySerial(nextSerial);
    if (duplicate && duplicate.id !== id) {
      throw new Error("SERIAL_EXISTS");
    }
  }

  const updated: Equipment = {
    ...existing,
    name: input.name !== undefined ? input.name.trim() : existing.name,
    category: input.category !== undefined ? input.category.trim() : existing.category,
    serialNumber: nextSerial,
    location: input.location !== undefined ? input.location.trim() : existing.location,
    status: input.status ?? existing.status,
    condition: input.condition ?? existing.condition,
    lastMaintenanceDate:
      input.lastMaintenanceDate !== undefined
        ? input.lastMaintenanceDate.trim()
        : existing.lastMaintenanceDate,
    nextMaintenanceDate:
      input.nextMaintenanceDate !== undefined
        ? input.nextMaintenanceDate.trim()
        : existing.nextMaintenanceDate,
    updatedAt: new Date().toISOString(),
  };

  equipmentList[index] = updated;
  return { ...updated };
}

export function deleteEquipment(id: string): boolean {
  const before = equipmentList.length;
  equipmentList = equipmentList.filter((item) => item.id !== id);
  return equipmentList.length < before;
}
