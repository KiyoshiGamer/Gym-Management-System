import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../server/app";
import { resetPaymentStore } from "../server/models/paymentStore";

describe("Payments API (/api/payments)", () => {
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
    resetPaymentStore();
  });

  afterAll(async () => {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
  });

  it("rejects unauthenticated requests with 401", async () => {
    const res = await fetch(`${baseUrl}/api/payments`);
    expect(res.status).toBe(401);
  });

  it("lists seeded payments", async () => {
    const res = await fetch(`${baseUrl}/api/payments`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.payments.length).toBeGreaterThanOrEqual(4);
  });

  it("validates, creates, and updates payment status", async () => {
    const badRes = await fetch(`${baseUrl}/api/payments`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ memberId: "", memberName: "", amount: 0, plan: "PRO", method: "CARD" }),
    });
    expect(badRes.status).toBe(400);

    const createRes = await fetch(`${baseUrl}/api/payments`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        memberId: "mem_05",
        memberName: "Noah Chen",
        amount: 149,
        plan: "ELITE",
        method: "CARD",
      }),
    });
    expect(createRes.status).toBe(201);
    const created = await createRes.json();
    expect(created.payment.status).toBe("PAID");
    expect(created.payment.amount).toBe(149);

    const refundRes = await fetch(`${baseUrl}/api/payments/${created.payment.id}/status`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status: "REFUNDED" }),
    });
    expect(refundRes.status).toBe(200);
    const refunded = await refundRes.json();
    expect(refunded.payment.status).toBe("REFUNDED");

    const missingRes = await fetch(`${baseUrl}/api/payments/pay_missing/status`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status: "PAID" }),
    });
    expect(missingRes.status).toBe(404);
  });
});
