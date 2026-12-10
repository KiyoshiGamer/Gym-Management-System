import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../server/app";
import { resetUserStore } from "../server/models/userStore";

describe("POST /api/auth/login", () => {
  let baseUrl = "";
  let server: ReturnType<ReturnType<typeof createApp>["listen"]>;

  beforeAll(async () => {
    const app = createApp();
    await new Promise<void>((resolve) => {
      server = app.listen(0, () => {
        const addr = server.address() as AddressInfo;
        baseUrl = `http://127.0.0.1:${addr.port}`;
        resolve();
      });
    });
  });

  afterAll(async () => {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
  });

  it("authenticates valid credentials and returns token + AuthUser without passwordHash", async () => {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "admin@ironpeakgym.com",
        password: "GymAdmin123!",
        rememberMe: true,
      }),
    });

    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.success).toBe(true);
    expect(typeof data.token).toBe("string");
    expect(data.token.split(".")).toHaveLength(3);
    expect(data.user).toEqual({
      id: "usr_admin_01",
      email: "admin@ironpeakgym.com",
      name: "Alex Rivera",
      role: "ADMIN",
    });
    expect("passwordHash" in data.user).toBe(false);
  });

  it("returns 401 with generic message for wrong password or unknown email", async () => {
    const wrongPasswordRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "admin@ironpeakgym.com",
        password: "WrongPassword!",
      }),
    });
    expect(wrongPasswordRes.status).toBe(401);
    const wrongPasswordBody = await wrongPasswordRes.json();
    expect(wrongPasswordBody).toEqual({
      success: false,
      error: "Invalid email or password",
    });

    const unknownEmailRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "unknown@ironpeakgym.com",
        password: "GymAdmin123!",
      }),
    });
    expect(unknownEmailRes.status).toBe(401);
    const unknownEmailBody = await unknownEmailRes.json();
    expect(unknownEmailBody).toEqual({
      success: false,
      error: "Invalid email or password",
    });
  });

  it("returns 400 with fieldErrors for missing or malformed input", async () => {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "not-an-email", password: "" }),
    });

    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.success).toBe(false);
    expect(data.fieldErrors).toEqual({
      email: "Enter a valid email address",
      password: "Password is required",
    });
  });

  describe("POST /api/auth/register", () => {
    beforeEach(() => {
      resetUserStore();
    });

    it("registers a new MEMBER account, rejects duplicate emails, and allows login", async () => {
      const badRes = await fetch(`${baseUrl}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "", email: "bad", password: "123" }),
      });
      expect(badRes.status).toBe(400);

      const regRes = await fetch(`${baseUrl}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Jamie Cruz",
          email: "jamie.cruz@example.com",
          password: "NewPassword123!",
        }),
      });
      expect(regRes.status).toBe(201);
      const regData = await regRes.json();
      expect(regData.success).toBe(true);
      expect(typeof regData.token).toBe("string");
      expect(regData.user.role).toBe("MEMBER");
      expect("passwordHash" in regData.user).toBe(false);

      const dupRes = await fetch(`${baseUrl}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Jamie Dup",
          email: "jamie.cruz@example.com",
          password: "NewPassword123!",
        }),
      });
      expect(dupRes.status).toBe(409);

      const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "jamie.cruz@example.com",
          password: "NewPassword123!",
        }),
      });
      expect(loginRes.status).toBe(200);
    });
  });
});
