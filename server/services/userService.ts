import type { UserRole } from "../../shared/types/auth";
import type {
  CreateUserRequest,
  UpdateUserRequest,
  UserErrorResponse,
  UserMutationResponse,
  UsersListResponse,
  UserStatus,
} from "../../shared/types/users";
import { createUser, deleteUser, listUsers, updateUser } from "../models/userStore";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VALID_ROLES: UserRole[] = ["ADMIN", "STAFF", "TRAINER", "MEMBER"];
const VALID_STATUSES: UserStatus[] = ["ACTIVE", "INACTIVE", "SUSPENDED"];

type ServiceResult<T> =
  | { status: 200 | 201; body: T }
  | { status: 400 | 404 | 409; body: UserErrorResponse };

export function getUsers(): ServiceResult<UsersListResponse> {
  return {
    status: 200,
    body: {
      success: true,
      users: listUsers(),
    },
  };
}

export function addUser(input: Partial<CreateUserRequest> | undefined): ServiceResult<UserMutationResponse> {
  const email = typeof input?.email === "string" ? input.email.trim() : "";
  const name = typeof input?.name === "string" ? input.name.trim() : "";
  const password = typeof input?.password === "string" ? input.password : "";
  const role = input?.role;
  const status = input?.status ?? "ACTIVE";

  if (!name) {
    return { status: 400, body: { success: false, error: "Name is required" } };
  }
  if (!email || !EMAIL_PATTERN.test(email)) {
    return { status: 400, body: { success: false, error: "A valid email address is required" } };
  }
  if (!role || !VALID_ROLES.includes(role)) {
    return { status: 400, body: { success: false, error: "Invalid user role" } };
  }
  if (!VALID_STATUSES.includes(status)) {
    return { status: 400, body: { success: false, error: "Invalid user status" } };
  }
  if (password.length < 6) {
    return { status: 400, body: { success: false, error: "Password must be at least 6 characters" } };
  }

  try {
    const user = createUser({ email, name, role, password, status });
    return { status: 201, body: { success: true, user } };
  } catch (err: any) {
    if (err?.message === "EMAIL_EXISTS") {
      return { status: 409, body: { success: false, error: "A user with this email already exists" } };
    }
    throw err;
  }
}

export function editUser(
  id: string,
  input: Partial<UpdateUserRequest> | undefined
): ServiceResult<UserMutationResponse> {
  if (!id.trim()) {
    return { status: 400, body: { success: false, error: "User ID is required" } };
  }

  if (input?.name !== undefined && !input.name.trim()) {
    return { status: 400, body: { success: false, error: "Name cannot be empty" } };
  }
  if (input?.email !== undefined && !EMAIL_PATTERN.test(input.email.trim())) {
    return { status: 400, body: { success: false, error: "A valid email address is required" } };
  }
  if (input?.role !== undefined && !VALID_ROLES.includes(input.role)) {
    return { status: 400, body: { success: false, error: "Invalid user role" } };
  }
  if (input?.status !== undefined && !VALID_STATUSES.includes(input.status)) {
    return { status: 400, body: { success: false, error: "Invalid user status" } };
  }
  if (input?.password !== undefined && input.password.length > 0 && input.password.length < 6) {
    return { status: 400, body: { success: false, error: "Password must be at least 6 characters" } };
  }

  try {
    const user = updateUser(id, input ?? {});
    return { status: 200, body: { success: true, user } };
  } catch (err: any) {
    if (err?.message === "USER_NOT_FOUND") {
      return { status: 404, body: { success: false, error: "User not found" } };
    }
    if (err?.message === "EMAIL_EXISTS") {
      return { status: 409, body: { success: false, error: "A user with this email already exists" } };
    }
    throw err;
  }
}

export function removeUser(id: string): ServiceResult<{ success: true }> {
  if (!deleteUser(id)) {
    return { status: 404, body: { success: false, error: "User not found" } };
  }
  return { status: 200, body: { success: true } };
}
