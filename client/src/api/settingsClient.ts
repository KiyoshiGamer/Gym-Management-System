import type {
  GymSettings,
  SettingsResponse,
  UpdateGymSettingsRequest,
} from "@shared/types/settings";

async function requestSettings(
  url: string,
  token: string,
  options: RequestInit = {}
): Promise<GymSettings> {
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(options.headers || {}),
    },
  });

  const body = (await response.json().catch(() => null)) as
    | SettingsResponse
    | { success: false; error?: string }
    | null;

  if (!response.ok || !body || !body.success) {
    const message = body && "error" in body && body.error ? body.error : "Settings request failed";
    throw new Error(message);
  }

  return body.settings;
}

export function fetchSettings(token: string): Promise<GymSettings> {
  return requestSettings("/api/settings", token);
}

export function saveGymSettings(
  token: string,
  payload: UpdateGymSettingsRequest
): Promise<GymSettings> {
  return requestSettings("/api/settings", token, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function resetGymSettings(token: string): Promise<GymSettings> {
  return requestSettings("/api/settings/reset", token, {
    method: "POST",
  });
}
