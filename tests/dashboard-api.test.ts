import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../server/app";
import { resetDashboardState } from "../server/services/dashboardService";

describe("Dashboard API", () => {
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
    resetDashboardState();
  });

  afterAll(async () => {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
  });

  it("rejects unauthenticated requests with 401", async () => {
    const res = await fetch(`${baseUrl}/api/dashboard/overview`);
    expect(res.status).toBe(401);
  });

  it("returns dashboard overview for authenticated users", async () => {
    const res = await fetch(`${baseUrl}/api/dashboard/overview`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.data.metrics.activeMembers).toBe(418);
    expect(body.data.classes.length).toBeGreaterThan(0);
    expect(body.data.recentCheckIns.length).toBeGreaterThan(0);
  });

  it("records a new member check-in and rejects empty names", async () => {
    const invalidRes = await fetch(`${baseUrl}/api/dashboard/check-ins`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ memberName: "   " }),
    });
    expect(invalidRes.status).toBe(400);

    const validRes = await fetch(`${baseUrl}/api/dashboard/check-ins`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ memberName: "Chris Taylor", membershipTier: "ELITE" }),
    });
    expect(validRes.status).toBe(201);
    const body = await validRes.json();
    expect(body.checkIn.memberName).toBe("Chris Taylor");
    expect(body.checkIn.membershipTier).toBe("ELITE");
    expect(body.data.metrics.checkedInToday).toBe(65);
  });

  it("updates class enrollment and returns 404 for unknown class", async () => {
    const enrollRes = await fetch(`${baseUrl}/api/dashboard/classes/cls_hiit_01/booking`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ action: "enroll" }),
    });
    expect(enrollRes.status).toBe(200);
    const enrollBody = await enrollRes.json();
    expect(enrollBody.session.enrolled).toBe(19);

    const missingRes = await fetch(`${baseUrl}/api/dashboard/classes/cls_missing/booking`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ action: "enroll" }),
    });
    expect(missingRes.status).toBe(404);
  });
});
