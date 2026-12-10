import type {
  CreateUserRequest,
  ManagedUser,
  UpdateUserRequest,
  UserMutationResponse,
  UsersListResponse,
} from "@shared/types/users";

async function requestUsers<T>(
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
    throw new Error(body?.error || "User management request failed");
  }

  return body as T;
}

export async function fetchUsers(token: string): Promise<ManagedUser[]> {
  const res = await requestUsers<UsersListResponse>("/api/users", token);
  return res.users;
}

export async function createUserAccount(
  token: string,
  payload: CreateUserRequest
): Promise<ManagedUser> {
  const res = await requestUsers<UserMutationResponse>("/api/users", token, {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return res.user;
}

export async function updateUserAccount(
  token: string,
  id: string,
  payload: UpdateUserRequest
): Promise<ManagedUser> {
  const res = await requestUsers<UserMutationResponse>(`/api/users/${id}`, token, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  return res.user;
}

export async function deleteUserAccount(token: string, id: string): Promise<void> {
  await requestUsers<{ success: true }>(`/api/users/${id}`, token, {
    method: "DELETE",
  });
}
