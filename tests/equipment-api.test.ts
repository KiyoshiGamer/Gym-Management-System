import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../server/app";
import { resetEquipmentStore } from "../server/models/equipmentStore";

describe("Equipment API (/api/equipment)", () => {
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
    resetEquipmentStore();
  });

  afterAll(async () => {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
  });

  it("rejects unauthenticated requests with 401", async () => {
    const res = await fetch(`${baseUrl}/api/equipment`);
    expect(res.status).toBe(401);
  });

  it("lists seeded equipment", async () => {
    const res = await fetch(`${baseUrl}/api/equipment`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.equipment.length).toBeGreaterThanOrEqual(4);
  });

  it("validates, creates, updates, and deletes equipment", async () => {
    const badRes = await fetch(`${baseUrl}/api/equipment`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ name: "", category: "", serialNumber: "", location: "" }),
    });
    expect(badRes.status).toBe(400);

    const createRes = await fetch(`${baseUrl}/api/equipment`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        name: "Assault AirBike Pro",
        category: "Cardio",
        serialNumber: "IP-BIK-5010",
        location: "Studio A",
        status: "AVAILABLE",
        condition: "EXCELLENT",
      }),
    });
    expect(createRes.status).toBe(201);
    const created = await createRes.json();
    expect(created.equipment.serialNumber).toBe("IP-BIK-5010");

    const dupRes = await fetch(`${baseUrl}/api/equipment`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        name: "Duplicate Bike",
        category: "Cardio",
        serialNumber: "IP-BIK-5010",
        location: "Studio A",
      }),
    });
    expect(dupRes.status).toBe(409);

    const patchRes = await fetch(`${baseUrl}/api/equipment/${created.equipment.id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status: "MAINTENANCE", condition: "FAIR" }),
    });
    expect(patchRes.status).toBe(200);
    const patched = await patchRes.json();
    expect(patched.equipment.status).toBe("MAINTENANCE");
    expect(patched.equipment.condition).toBe("FAIR");

    const delRes = await fetch(`${baseUrl}/api/equipment/${created.equipment.id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(delRes.status).toBe(200);

    const missingDel = await fetch(`${baseUrl}/api/equipment/${created.equipment.id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(missingDel.status).toBe(404);
  });
});
