// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { GymSettings } from "../shared/types/settings";
import { SettingsPage } from "../client/src/pages/SettingsPage";

const mockSettings: GymSettings = {
  gymName: "IronPeak Gym",
  contactEmail: "support@ironpeakgym.com",
  contactPhone: "555-0100",
  address: "742 Summit Ave, Suite 200, Denver, CO",
  timezone: "America/Denver",
  currency: "USD",
  maxFloorCapacity: 120,
  operatingHours: {
    weekdayOpen: "05:30",
    weekdayClose: "22:00",
    weekendOpen: "07:00",
    weekendClose: "20:00",
  },
  notifications: {
    emailReminders: true,
    paymentReceipts: true,
    maintenanceAlerts: true,
    capacityWarnings: false,
  },
  updatedAt: "2026-12-01T08:00:00.000Z",
};

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("SettingsPage", () => {
  it("loads settings, saves updates, and resets to defaults", async () => {
    const updatedSettings: GymSettings = {
      ...mockSettings,
      gymName: "IronPeak Flagship",
    };

    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ success: true, settings: mockSettings }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ success: true, settings: updatedSettings }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ success: true, settings: mockSettings }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      );

    render(<SettingsPage token="mock.token" />);

    const nameInput = (await screen.findByLabelText(/gym name/i)) as HTMLInputElement;
    expect(nameInput.value).toBe("IronPeak Gym");

    fireEvent.change(nameInput, { target: { value: "IronPeak Flagship" } });
    fireEvent.click(screen.getByRole("button", { name: /save settings/i }));

    expect(await screen.findByRole("status")).toHaveTextContent(/saved successfully/i);

    fireEvent.click(screen.getByRole("button", { name: /reset defaults/i }));
    await waitFor(() => {
      expect((screen.getByLabelText(/gym name/i) as HTMLInputElement).value).toBe("IronPeak Gym");
    });
  });
});
