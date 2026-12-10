import type { AuthUser } from "../../shared/types/auth";
import type {
  CreateUserRequest,
  ManagedUser,
  UpdateUserRequest,
  UserStatus,
} from "../../shared/types/users";
import { hashPassword } from "../utils/password";

export interface StoredUser extends AuthUser {
  passwordHash: string;
  status: UserStatus;
  createdAt: string;
  updatedAt: string;
}

const initialSeededUsers: () => StoredUser[] = () => {
  const now = "2026-12-01T08:00:00.000Z";
  return [
    {
      id: "usr_admin_01",
      email: "admin@ironpeakgym.com",
      name: "Alex Rivera",
      role: "ADMIN",
      status: "ACTIVE",
      passwordHash: hashPassword("GymAdmin123!"),
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "usr_trainer_01",
      email: "trainer@ironpeakgym.com",
      name: "Jordan Lee",
      role: "TRAINER",
      status: "ACTIVE",
      passwordHash: hashPassword("Trainer123!"),
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "usr_staff_01",
      email: "frontdesk@ironpeakgym.com",
      name: "Taylor Morgan",
      role: "STAFF",
      status: "ACTIVE",
      passwordHash: hashPassword("Staff123!"),
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "usr_member_01",
      email: "maya.lin@example.com",
      name: "Maya Lin",
      role: "MEMBER",
      status: "INACTIVE",
      passwordHash: hashPassword("Member123!"),
      createdAt: now,
      updatedAt: now,
    },
  ];
};

let users: StoredUser[] = initialSeededUsers();

export function resetUserStore(): void {
  users = initialSeededUsers();
}

/**
 * Looks up a user by email (case-insensitive, trimmed).
 */
export function findUserByEmail(email: string): StoredUser | undefined {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return undefined;
  return users.find((user) => user.email.toLowerCase() === normalized);
}

/**
 * Looks up a user by ID.
 */
export function findUserById(id: string): StoredUser | undefined {
  return users.find((user) => user.id === id);
}

/**
 * Strips sensitive credential fields before returning auth user data to clients.
 */
export function toAuthUser(user: StoredUser): AuthUser {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  };
}

/**
 * Strips passwordHash and returns ManagedUser metadata for user management views.
 */
export function toManagedUser(user: StoredUser): ManagedUser {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    status: user.status,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export function listUsers(): ManagedUser[] {
  return users.map(toManagedUser);
}

export function createUser(input: CreateUserRequest): ManagedUser {
  const normalizedEmail = input.email.trim().toLowerCase();
  if (findUserByEmail(normalizedEmail)) {
    throw new Error("EMAIL_EXISTS");
  }

  const now = new Date().toISOString();
  const created: StoredUser = {
    id: `usr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    email: normalizedEmail,
    name: input.name.trim(),
    role: input.role,
    status: input.status ?? "ACTIVE",
    passwordHash: hashPassword(input.password),
    createdAt: now,
    updatedAt: now,
  };

  users = [created, ...users];
  return toManagedUser(created);
}

export function updateUser(id: string, input: UpdateUserRequest): ManagedUser {
  const index = users.findIndex((user) => user.id === id);
  if (index === -1) {
    throw new Error("USER_NOT_FOUND");
  }

  const existing = users[index];
  const nextEmail = input.email !== undefined ? input.email.trim().toLowerCase() : existing.email;
  if (nextEmail !== existing.email) {
    const duplicate = findUserByEmail(nextEmail);
    if (duplicate && duplicate.id !== id) {
      throw new Error("EMAIL_EXISTS");
    }
  }

  const updated: StoredUser = {
    ...existing,
    email: nextEmail,
    name: input.name !== undefined ? input.name.trim() : existing.name,
    role: input.role ?? existing.role,
    status: input.status ?? existing.status,
    passwordHash: input.password ? hashPassword(input.password) : existing.passwordHash,
    updatedAt: new Date().toISOString(),
  };

  users[index] = updated;
  return toManagedUser(updated);
}

export function deleteUser(id: string): boolean {
  const before = users.length;
  users = users.filter((user) => user.id !== id);
  return users.length < before;
}
