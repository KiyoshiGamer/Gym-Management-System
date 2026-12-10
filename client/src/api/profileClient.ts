import type {
  ProfileErrorResponse,
  ProfileResponse,
  UpdateProfileRequest,
} from "@shared/types/profile";

async function requestProfile(
  url: string,
  token: string,
  options: RequestInit = {}
): Promise<ProfileResponse["profile"]> {
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(options.headers || {}),
    },
  });

  const body = (await response.json().catch(() => null)) as
    | ProfileResponse
    | ProfileErrorResponse
    | null;

  if (!response.ok || !body || !body.success) {
    const message = body && "error" in body && body.error ? body.error : "Profile request failed";
    throw new Error(message);
  }

  return body.profile;
}

export function fetchProfile(token: string): Promise<ProfileResponse["profile"]> {
  return requestProfile("/api/profile", token);
}

export function updateProfile(
  token: string,
  payload: UpdateProfileRequest
): Promise<ProfileResponse["profile"]> {
  return requestProfile("/api/profile", token, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}
