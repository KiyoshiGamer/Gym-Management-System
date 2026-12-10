import type { UserRole } from "./auth";

export type UserStatus = "ACTIVE" | "INACTIVE" | "SUSPENDED";

export interface ManagedUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserRequest {
  email: string;
  name: string;
  role: UserRole;
  password: string;
  status?: UserStatus;
}

export interface UpdateUserRequest {
  email?: string;
  name?: string;
  role?: UserRole;
  status?: UserStatus;
  password?: string;
}

export interface UsersListResponse {
  success: true;
  users: ManagedUser[];
}

export interface UserMutationResponse {
  success: true;
  user: ManagedUser;
}

export interface UserErrorResponse {
  success: false;
  error: string;
}
