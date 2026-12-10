import type { UserRole } from "./auth";
import type { UserStatus } from "./users";

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateProfileRequest {
  name?: string;
  email?: string;
  currentPassword?: string;
  newPassword?: string;
  password?: string;
}

export interface ProfileResponse {
  success: true;
  profile: UserProfile;
}

export interface ProfileErrorResponse {
  success: false;
  error: string;
}
