import type {
  AuthErrorResponse,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
} from "@shared/types/auth";

export class AuthApiError extends Error {
  status: number;
  fieldErrors?: Partial<Record<"name" | "email" | "password", string>>;

  constructor(
    message: string,
    status: number,
    fieldErrors?: Partial<Record<"name" | "email" | "password", string>>
  ) {
    super(message);
    this.name = "AuthApiError";
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

async function postAuth<T extends LoginResponse | RegisterResponse>(
  url: string,
  payload: LoginRequest | RegisterRequest
): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  let data: T | AuthErrorResponse | null = null;
  try {
    data = (await response.json()) as T | AuthErrorResponse;
  } catch {
    throw new AuthApiError("Unable to reach authentication server.", response.status);
  }

  if (!response.ok || !data || !data.success) {
    const errBody = data as AuthErrorResponse | null;
    throw new AuthApiError(
      errBody?.error || "Authentication failed. Please try again.",
      response.status,
      errBody?.fieldErrors
    );
  }

  return data;
}

export function login(payload: LoginRequest): Promise<LoginResponse> {
  return postAuth<LoginResponse>("/api/auth/login", payload);
}

export function register(payload: RegisterRequest): Promise<RegisterResponse> {
  return postAuth<RegisterResponse>("/api/auth/register", payload);
}
