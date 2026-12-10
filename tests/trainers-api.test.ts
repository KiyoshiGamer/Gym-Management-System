import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../server/app";
import { resetTrainerStore } from "../server/models/trainerStore";

describe("Trainers API (/api/trainers)", () => {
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
    resetTrainerStore();
  });

  afterAll(async () => {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
  });

  it("rejects unauthenticated requests with 401", async () => {
    const res = await fetch(`${baseUrl}/api/trainers`);
    expect(res.status).toBe(401);
  });

  it("lists seeded trainers", async () => {
    const res = await fetch(`${baseUrl}/api/trainers`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.trainers.length).toBeGreaterThanOrEqual(4);
  });

  it("validates, creates, updates, and deletes a trainer", async () => {
    const badRes = await fetch(`${baseUrl}/api/trainers`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ name: "", email: "bad", phone: "", specialty: "" }),
    });
    expect(badRes.status).toBe(400);

    const createRes = await fetch(`${baseUrl}/api/trainers`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        name: "Maya Lin",
        email: "maya.coach@ironpeakgym.com",
        phone: "555-0299",
        specialty: "Pilates & Core",
        status: "ACTIVE",
      }),
    });
    expect(createRes.status).toBe(201);
    const created = await createRes.json();
    expect(created.trainer.email).toBe("maya.coach@ironpeakgym.com");

    const dupRes = await fetch(`${baseUrl}/api/trainers`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        name: "Duplicate",
        email: "maya.coach@ironpeakgym.com",
        phone: "555-0299",
        specialty: "Yoga",
      }),
    });
    expect(dupRes.status).toBe(409);

    const patchRes = await fetch(`${baseUrl}/api/trainers/${created.trainer.id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ specialty: "Mobility & Pilates", status: "ON_LEAVE" }),
    });
    expect(patchRes.status).toBe(200);
    const patched = await patchRes.json();
    expect(patched.trainer.specialty).toBe("Mobility & Pilates");
    expect(patched.trainer.status).toBe("ON_LEAVE");

    const delRes = await fetch(`${baseUrl}/api/trainers/${created.trainer.id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(delRes.status).toBe(200);

    const missingDel = await fetch(`${baseUrl}/api/trainers/${created.trainer.id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(missingDel.status).toBe(404);
  });

  it("validates and persists certifications, hourlyRate, rating, and availability", async () => {
    const invalidRate = await fetch(`${baseUrl}/api/trainers`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        name: "Bad Rate",
        email: "bad.rate@ironpeakgym.com",
        phone: "555-0999",
        specialty: "Yoga",
        hourlyRate: -10,
      }),
    });
    expect(invalidRate.status).toBe(400);

    const createRes = await fetch(`${baseUrl}/api/trainers`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        name: "Avery Brooks",
        email: "avery@ironpeakgym.com",
        phone: "555-0311",
        specialty: "Athletic Conditioning",
        certifications: ["CSCS", "CPR/AED"],
        hourlyRate: 90,
        rating: 4.9,
        availability: [
          { day: "MON", startTime: "08:00", endTime: "16:00", available: true },
          { day: "TUE", startTime: "08:00", endTime: "16:00", available: false },
        ],
      }),
    });
    expect(createRes.status).toBe(201);
    const created = await createRes.json();
    expect(created.trainer.hourlyRate).toBe(90);
    expect(created.trainer.rating).toBe(4.9);
    expect(created.trainer.certifications).toEqual(["CSCS", "CPR/AED"]);
    expect(created.trainer.availability).toHaveLength(2);

    const detailRes = await fetch(`${baseUrl}/api/trainers/${created.trainer.id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(detailRes.status).toBe(200);
    const detail = await detailRes.json();
    expect(detail.trainer.name).toBe("Avery Brooks");
  });
});
