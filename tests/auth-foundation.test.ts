import { describe, expect, it } from "vitest";
import { findUserByEmail, toAuthUser } from "../server/models/userStore";
import { hashPassword, verifyPassword } from "../server/utils/password";

describe("password hashing utility", () => {
  it("hashes and verifies matching passwords", () => {
    const hash = hashPassword("GymAdmin123!");
    expect(hash).toContain(":");
    expect(hash).not.toContain("GymAdmin123!");
    expect(verifyPassword("GymAdmin123!", hash)).toBe(true);
  });

  it("rejects non-matching passwords and malformed hashes", () => {
    const hash = hashPassword("GymAdmin123!");
    expect(verifyPassword("WrongPassword", hash)).toBe(false);
    expect(verifyPassword("GymAdmin123!", "malformed")).toBe(false);
  });

  it("uses unique random salts for identical passwords", () => {
    const hashA = hashPassword("SamePass123!");
    const hashB = hashPassword("SamePass123!");
    expect(hashA).not.toBe(hashB);
  });
});

describe("user credential store", () => {
  it("finds seeded users case-insensitively and strips passwordHash in toAuthUser", () => {
    const user = findUserByEmail("  ADMIN@IRONPEAKGYM.COM ");
    expect(user).toBeDefined();
    expect(user?.role).toBe("ADMIN");

    const authUser = toAuthUser(user!);
    expect(authUser).toEqual({
      id: user!.id,
      email: user!.email,
      name: user!.name,
      role: user!.role,
    });
    expect("passwordHash" in authUser).toBe(false);
  });

  it("returns undefined for unknown emails", () => {
    expect(findUserByEmail("nobody@ironpeakgym.com")).toBeUndefined();
    expect(findUserByEmail("   ")).toBeUndefined();
  });
});
