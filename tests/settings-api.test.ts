import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../server/app";
import { resetSettingsStore } from "../server/models/settingsStore";

describe("Settings API (/api/settings)", () => {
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
    resetSettingsStore();
  });

  afterAll(async () => {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
  });

  it("rejects unauthenticated requests with 401", async () => {
    const res = await fetch(`${baseUrl}/api/settings`);
    expect(res.status).toBe(401);
  });

  it("fetches, validates, updates, and resets gym settings", async () => {
    const getRes = await fetch(`${baseUrl}/api/settings`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(getRes.status).toBe(200);
    const initial = await getRes.json();
    expect(initial.settings.gymName).toBe("IronPeak Gym");

    const badRes = await fetch(`${baseUrl}/api/settings`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ contactEmail: "not-an-email" }),
    });
    expect(badRes.status).toBe(400);

    const patchRes = await fetch(`${baseUrl}/api/settings`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        gymName: "IronPeak Elite",
        maxFloorCapacity: 150,
        notifications: { capacityWarnings: true },
      }),
    });
    expect(patchRes.status).toBe(200);
    const updated = await patchRes.json();
    expect(updated.settings.gymName).toBe("IronPeak Elite");
    expect(updated.settings.maxFloorCapacity).toBe(150);
    expect(updated.settings.notifications.capacityWarnings).toBe(true);

    const resetRes = await fetch(`${baseUrl}/api/settings/reset`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(resetRes.status).toBe(200);
    const restored = await resetRes.json();
    expect(restored.settings.gymName).toBe("IronPeak Gym");
    expect(restored.settings.maxFloorCapacity).toBe(120);
  });
});
