import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../server/app";
import { resetAttendanceStore } from "../server/models/attendanceStore";

describe("Attendance API (/api/attendance)", () => {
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
    resetAttendanceStore();
  });

  afterAll(async () => {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
  });

  it("rejects unauthenticated requests with 401", async () => {
    const res = await fetch(`${baseUrl}/api/attendance`);
    expect(res.status).toBe(401);
  });

  it("lists attendance records and stats, and supports check-in and check-out", async () => {
    const listRes = await fetch(`${baseUrl}/api/attendance`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(listRes.status).toBe(200);
    const listBody = await listRes.json();
    expect(listBody.success).toBe(true);
    expect(listBody.records.length).toBeGreaterThanOrEqual(4);
    expect(listBody.stats.currentlyCheckedIn).toBe(2);

    const badCheckIn = await fetch(`${baseUrl}/api/attendance/check-in`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ memberId: "", memberName: "" }),
    });
    expect(badCheckIn.status).toBe(400);

    const checkInRes = await fetch(`${baseUrl}/api/attendance/check-in`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        memberId: "mem_09",
        memberName: "Noah Chen",
        trainerName: "Jordan Lee",
        notes: "Strength circuit",
      }),
    });
    expect(checkInRes.status).toBe(201);
    const created = await checkInRes.json();
    expect(created.record.status).toBe("checked-in");
    expect(created.stats.currentlyCheckedIn).toBe(3);

    const checkOutRes = await fetch(`${baseUrl}/api/attendance/${created.record.id}/check-out`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({}),
    });
    expect(checkOutRes.status).toBe(200);
    const checkedOut = await checkOutRes.json();
    expect(checkedOut.record.status).toBe("checked-out");
    expect(checkedOut.record.checkOutTime).toBeTruthy();

    const dupCheckOut = await fetch(`${baseUrl}/api/attendance/${created.record.id}/check-out`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({}),
    });
    expect(dupCheckOut.status).toBe(409);

    const missingCheckOut = await fetch(`${baseUrl}/api/attendance/att_missing/check-out`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({}),
    });
    expect(missingCheckOut.status).toBe(404);
  });
});
