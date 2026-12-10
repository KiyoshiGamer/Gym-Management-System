import type {
  CreateEquipmentInput,
  Equipment,
  EquipmentListResponse,
  EquipmentMutationResponse,
  UpdateEquipmentInput,
} from "@shared/types/equipment";

async function requestEquipment<T>(
  url: string,
  token: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(options.headers || {}),
    },
  });

  const body = await response.json().catch(() => null);
  if (!response.ok || !body || !body.success) {
    throw new Error(body?.error || "Equipment management request failed");
  }

  return body as T;
}

export async function fetchEquipment(token: string): Promise<Equipment[]> {
  const res = await requestEquipment<EquipmentListResponse>("/api/equipment", token);
  return res.equipment;
}

export async function createEquipmentRecord(
  token: string,
  payload: CreateEquipmentInput
): Promise<Equipment> {
  const res = await requestEquipment<EquipmentMutationResponse>("/api/equipment", token, {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return res.equipment;
}

export async function updateEquipmentRecord(
  token: string,
  id: string,
  payload: UpdateEquipmentInput
): Promise<Equipment> {
  const res = await requestEquipment<EquipmentMutationResponse>(`/api/equipment/${id}`, token, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  return res.equipment;
}

export async function deleteEquipmentRecord(token: string, id: string): Promise<void> {
  await requestEquipment<{ success: true }>(`/api/equipment/${id}`, token, {
    method: "DELETE",
  });
}
