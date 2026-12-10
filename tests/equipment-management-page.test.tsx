// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Equipment } from "../shared/types/equipment";
import { EquipmentManagementPage } from "../client/src/pages/EquipmentManagementPage";

const seededEquipment: Equipment[] = [
  {
    id: "eqp_01",
    name: "Commercial Treadmill X9",
    category: "Cardio",
    serialNumber: "IP-TRD-1001",
    location: "Cardio Deck",
    status: "AVAILABLE",
    condition: "EXCELLENT",
    lastMaintenanceDate: "2026-11-10",
    nextMaintenanceDate: "2027-02-10",
    updatedAt: "2026-12-01T08:00:00.000Z",
  },
  {
    id: "eqp_02",
    name: "Concept2 RowErg",
    category: "Cardio",
    serialNumber: "IP-ROW-3015",
    location: "Studio A",
    status: "MAINTENANCE",
    condition: "FAIR",
    lastMaintenanceDate: "2026-09-05",
    nextMaintenanceDate: "2026-12-10",
    updatedAt: "2026-12-01T08:00:00.000Z",
  },
];

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("EquipmentManagementPage", () => {
  it("loads equipment and filters by search query", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(JSON.stringify({ success: true, equipment: seededEquipment }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );

    render(<EquipmentManagementPage token="mock.token" />);

    expect(await screen.findByText("Commercial Treadmill X9")).toBeInTheDocument();
    expect(screen.getByText("Concept2 RowErg")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/search equipment/i), { target: { value: "RowErg" } });
    expect(screen.queryByText("Commercial Treadmill X9")).not.toBeInTheDocument();
    expect(screen.getByText("Concept2 RowErg")).toBeInTheDocument();
  });

  it("creates and deletes an equipment item", async () => {
    const newItem: Equipment = {
      id: "eqp_03",
      name: "Assault AirBike Pro",
      category: "Cardio",
      serialNumber: "IP-BIK-5010",
      location: "Studio A",
      status: "AVAILABLE",
      condition: "EXCELLENT",
      lastMaintenanceDate: "2026-12-07",
      nextMaintenanceDate: "2027-03-07",
      updatedAt: "2026-12-07T08:00:00.000Z",
    };

    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ success: true, equipment: seededEquipment }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ success: true, equipment: newItem }), {
          status: 201,
          headers: { "Content-Type": "application/json" },
        })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ success: true }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      );

    render(<EquipmentManagementPage token="mock.token" />);
    await screen.findByText("Commercial Treadmill X9");

    fireEvent.click(screen.getByRole("button", { name: /\+ add equipment/i }));
    fireEvent.change(screen.getByLabelText(/equipment name/i), {
      target: { value: "Assault AirBike Pro" },
    });
    fireEvent.change(screen.getByLabelText(/category/i), { target: { value: "Cardio" } });
    fireEvent.change(screen.getByLabelText(/serial number/i), {
      target: { value: "IP-BIK-5010" },
    });
    fireEvent.change(screen.getByLabelText(/location/i), { target: { value: "Studio A" } });
    fireEvent.click(screen.getByRole("button", { name: /create equipment/i }));

    expect(await screen.findByText("Assault AirBike Pro")).toBeInTheDocument();

    const deleteButtons = screen.getAllByRole("button", { name: /delete/i });
    fireEvent.click(deleteButtons[0]);

    await waitFor(() => {
      expect(screen.queryByText("Assault AirBike Pro")).not.toBeInTheDocument();
    });
  });
});
