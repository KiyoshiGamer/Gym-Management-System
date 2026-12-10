import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../server/app";
import { resetDashboardState } from "../server/services/dashboardService";
import { resetMemberStore } from "../server/models/memberStore";
import { resetPaymentStore } from "../server/models/paymentStore";

describe("Reports API (/api/reports/summary)", () => {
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
    resetMemberStore();
    resetPaymentStore();
  });

  afterAll(async () => {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
  });

  it("rejects unauthenticated requests with 401", async () => {
    const res = await fetch(`${baseUrl}/api/reports/summary`);
    expect(res.status).toBe(401);
  });

  it("returns aggregated revenue, membership, and class utilization metrics", async () => {
    const res = await fetch(`${baseUrl}/api/reports/summary?range=90D`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.data.range).toBe("90D");
    expect(body.data.totalRevenue).toBe(238);
    expect(body.data.pendingRevenue).toBe(49);
    expect(body.data.totalMembers).toBe(4);
    expect(body.data.activeMembers).toBe(2);
    expect(body.data.revenueByPlan).toHaveLength(3);
    expect(body.data.classUtilization.length).toBeGreaterThan(0);
  });
});
