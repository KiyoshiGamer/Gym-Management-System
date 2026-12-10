export type UserRole = "ADMIN" | "STAFF" | "TRAINER" | "MEMBER";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}

export interface LoginRequest {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface LoginResponse {
  success: true;
  token: string;
  user: AuthUser;
}

export type RegisterResponse = LoginResponse;

export interface AuthErrorResponse {
  success: false;
  error: string;
  fieldErrors?: Partial<Record<"name" | "email" | "password", string>>;
}
