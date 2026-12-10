import type {
  ProfileErrorResponse,
  ProfileResponse,
  UpdateProfileRequest,
} from "../../shared/types/profile";
import { findUserById, toManagedUser, updateUser } from "../models/userStore";
import { verifyPassword } from "../utils/password";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type ServiceResult<T> =
  | { status: 200; body: T }
  | { status: 400 | 401 | 404 | 409; body: ProfileErrorResponse };

export function getProfile(userId: string): ServiceResult<ProfileResponse> {
  const user = findUserById(userId);
  if (!user) {
    return { status: 404, body: { success: false, error: "User not found" } };
  }

  return {
    status: 200,
    body: {
      success: true,
      profile: toManagedUser(user),
    },
  };
}

export function updateProfile(
  userId: string,
  input: Partial<UpdateProfileRequest> | undefined
): ServiceResult<ProfileResponse> {
  const existing = findUserById(userId);
  if (!existing) {
    return { status: 404, body: { success: false, error: "User not found" } };
  }

  if (input?.name !== undefined && !input.name.trim()) {
    return { status: 400, body: { success: false, error: "Name cannot be empty" } };
  }

  if (input?.email !== undefined && !EMAIL_PATTERN.test(input.email.trim())) {
    return {
      status: 400,
      body: { success: false, error: "A valid email address is required" },
    };
  }

  const nextPassword =
    typeof input?.newPassword === "string"
      ? input.newPassword
      : typeof input?.password === "string"
        ? input.password
        : undefined;

  if (input?.currentPassword !== undefined && !verifyPassword(input.currentPassword, existing.passwordHash)) {
    return {
      status: 400,
      body: { success: false, error: "Current password is incorrect" },
    };
  }

  if (nextPassword !== undefined && nextPassword.length > 0 && nextPassword.length < 6) {
    return {
      status: 400,
      body: { success: false, error: "Password must be at least 6 characters" },
    };
  }

  try {
    const profile = updateUser(userId, {
      name: input?.name,
      email: input?.email,
      password: nextPassword && nextPassword.length > 0 ? nextPassword : undefined,
    });
    return { status: 200, body: { success: true, profile } };
  } catch (err: any) {
    if (err?.message === "USER_NOT_FOUND") {
      return { status: 404, body: { success: false, error: "User not found" } };
    }
    if (err?.message === "EMAIL_EXISTS") {
      return {
        status: 409,
        body: { success: false, error: "A user with this email already exists" },
      };
    }
    throw err;
  }
}
