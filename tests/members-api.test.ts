import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../server/app";
import { resetMemberStore } from "../server/models/memberStore";

describe("Members API (/api/members)", () => {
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
    resetMemberStore();
  });

  afterAll(async () => {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
  });

  it("rejects unauthenticated requests with 401", async () => {
    const res = await fetch(`${baseUrl}/api/members`);
    expect(res.status).toBe(401);
  });

  it("lists seeded members", async () => {
    const res = await fetch(`${baseUrl}/api/members`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.members.length).toBeGreaterThanOrEqual(4);
  });

  it("validates, creates, updates, and deletes a member", async () => {
    const badRes = await fetch(`${baseUrl}/api/members`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ name: "", email: "bad", phone: "", plan: "PRO" }),
    });
    expect(badRes.status).toBe(400);

    const createRes = await fetch(`${baseUrl}/api/members`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        name: "Noah Chen",
        email: "noah.chen@example.com",
        phone: "555-0199",
        plan: "ELITE",
        status: "ACTIVE",
      }),
    });
    expect(createRes.status).toBe(201);
    const created = await createRes.json();
    expect(created.member.email).toBe("noah.chen@example.com");

    const dupRes = await fetch(`${baseUrl}/api/members`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        name: "Noah Duplicate",
        email: "noah.chen@example.com",
        phone: "555-0199",
        plan: "BASIC",
      }),
    });
    expect(dupRes.status).toBe(409);

    const patchRes = await fetch(`${baseUrl}/api/members/${created.member.id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ plan: "PRO", status: "PAUSED" }),
    });
    expect(patchRes.status).toBe(200);
    const patched = await patchRes.json();
    expect(patched.member.plan).toBe("PRO");
    expect(patched.member.status).toBe("PAUSED");

    const delRes = await fetch(`${baseUrl}/api/members/${created.member.id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(delRes.status).toBe(200);

    const missingDel = await fetch(`${baseUrl}/api/members/${created.member.id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(missingDel.status).toBe(404);
  });
});
