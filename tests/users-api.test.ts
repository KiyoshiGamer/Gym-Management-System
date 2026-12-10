import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../server/app";
import { resetUserStore } from "../server/models/userStore";

describe("Users API (/api/users)", () => {
  let baseUrl = "";
  let token = "";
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

    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "admin@ironpeakgym.com",
        password: "GymAdmin123!",
      }),
    });
    const loginData = await loginRes.json();
    token = loginData.token;
  });

  beforeEach(() => {
    resetUserStore();
  });

  afterAll(async () => {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
  });

  it("rejects unauthenticated requests with 401", async () => {
    const res = await fetch(`${baseUrl}/api/users`);
    expect(res.status).toBe(401);
  });

  it("lists seeded users without passwordHash", async () => {
    const res = await fetch(`${baseUrl}/api/users`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.users.length).toBeGreaterThanOrEqual(4);
    for (const user of body.users) {
      expect("passwordHash" in user).toBe(false);
    }
  });

  it("creates, updates, and deletes a user", async () => {
    const createRes = await fetch(`${baseUrl}/api/users`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        name: "Elena Rostova",
        email: "elena@ironpeakgym.com",
        role: "TRAINER",
        status: "ACTIVE",
        password: "Password123!",
      }),
    });
    expect(createRes.status).toBe(201);
    const created = await createRes.json();
    expect(created.user.email).toBe("elena@ironpeakgym.com");

    const dupRes = await fetch(`${baseUrl}/api/users`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        name: "Duplicate",
        email: "elena@ironpeakgym.com",
        role: "STAFF",
        password: "Password123!",
      }),
    });
    expect(dupRes.status).toBe(409);

    const patchRes = await fetch(`${baseUrl}/api/users/${created.user.id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ role: "ADMIN", status: "SUSPENDED" }),
    });
    expect(patchRes.status).toBe(200);
    const patched = await patchRes.json();
    expect(patched.user.role).toBe("ADMIN");
    expect(patched.user.status).toBe("SUSPENDED");

    const deleteRes = await fetch(`${baseUrl}/api/users/${created.user.id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(deleteRes.status).toBe(200);

    const missingDeleteRes = await fetch(`${baseUrl}/api/users/${created.user.id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(missingDeleteRes.status).toBe(404);
  });
});
