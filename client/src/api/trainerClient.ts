import type {
  CreateTrainerInput,
  Trainer,
  TrainerListResponse,
  TrainerMutationResponse,
  UpdateTrainerInput,
} from "@shared/types/trainers";

async function requestTrainers<T>(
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
    throw new Error(body?.error || "Trainer management request failed");
  }

  return body as T;
}

export async function fetchTrainers(token: string): Promise<Trainer[]> {
  const res = await requestTrainers<TrainerListResponse>("/api/trainers", token);
  return res.trainers;
}

export async function fetchTrainerById(token: string, id: string): Promise<Trainer> {
  const res = await requestTrainers<TrainerMutationResponse>(`/api/trainers/${id}`, token);
  return res.trainer;
}

export async function createTrainerRecord(
  token: string,
  payload: CreateTrainerInput
): Promise<Trainer> {
  const res = await requestTrainers<TrainerMutationResponse>("/api/trainers", token, {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return res.trainer;
}

export async function updateTrainerRecord(
  token: string,
  id: string,
  payload: UpdateTrainerInput
): Promise<Trainer> {
  const res = await requestTrainers<TrainerMutationResponse>(`/api/trainers/${id}`, token, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  return res.trainer;
}

export async function deleteTrainerRecord(token: string, id: string): Promise<void> {
  await requestTrainers<{ success: true }>(`/api/trainers/${id}`, token, {
    method: "DELETE",
  });
}
