// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { LoginResponse } from "../shared/types/auth";
import type { DashboardOverview } from "../shared/types/dashboard";
import { DashboardPage } from "../client/src/pages/DashboardPage";

const mockSession: LoginResponse = {
  success: true,
  token: "mock.jwt.token",
  user: {
    id: "usr_admin_01",
    email: "admin@ironpeakgym.com",
    name: "Alex Rivera",
    role: "ADMIN",
  },
};

const mockOverview: DashboardOverview = {
  metrics: {
    activeMembers: 418,
    checkedInToday: 64,
    floorCapacity: 120,
    monthlyRevenue: 34850,
    activeClassesToday: 2,
  },
  classes: [
    {
      id: "cls_hiit_01",
      name: "HIIT Metabolic Burn",
      trainer: "Jordan Lee",
      startTime: "09:00 AM",
      room: "Studio A",
      enrolled: 18,
      capacity: 20,
      status: "IN_PROGRESS",
    },
  ],
  recentCheckIns: [
    {
      id: "chk_101",
      memberName: "Maya Lin",
      membershipTier: "ELITE",
      checkedInAt: "08:42 AM",
      status: "ACTIVE",
    },
  ],
};

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("DashboardPage", () => {
  it("loads and displays KPI metrics, classes, and recent check-ins", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(JSON.stringify({ success: true, data: mockOverview }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );

    render(<DashboardPage session={mockSession} onSignOut={vi.fn()} />);

    expect(await screen.findByText("418")).toBeInTheDocument();
    expect(screen.getByText("64 / 120")).toBeInTheDocument();
    expect(screen.getByText("$34,850")).toBeInTheDocument();
    expect(screen.getByText("HIIT Metabolic Burn")).toBeInTheDocument();
    expect(screen.getByText("Maya Lin")).toBeInTheDocument();
  });

  it("submits a quick member check-in and updates the list", async () => {
    const updatedOverview: DashboardOverview = {
      ...mockOverview,
      metrics: { ...mockOverview.metrics, checkedInToday: 65 },
      recentCheckIns: [
        {
          id: "chk_102",
          memberName: "Samira Patel",
          membershipTier: "PRO",
          checkedInAt: "09:30 AM",
          status: "ACTIVE",
        },
        ...mockOverview.recentCheckIns,
      ],
    };

    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ success: true, data: mockOverview }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ success: true, data: updatedOverview }), {
          status: 201,
          headers: { "Content-Type": "application/json" },
        })
      );

    render(<DashboardPage session={mockSession} onSignOut={vi.fn()} />);
    await screen.findByText("Maya Lin");

    fireEvent.change(screen.getByLabelText(/member full name/i), {
      target: { value: "Samira Patel" },
    });
    fireEvent.click(screen.getByRole("button", { name: /^check in$/i }));

    await waitFor(() => {
      expect(screen.getByText("Samira Patel")).toBeInTheDocument();
    });
    expect(screen.getByText("65 / 120")).toBeInTheDocument();
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });

  it("shows error alert when overview fetch fails", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(JSON.stringify({ success: false, error: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      })
    );

    render(<DashboardPage session={mockSession} onSignOut={vi.fn()} />);
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Unauthorized");
  });

  it("switches to User Management tab and renders UserManagementPage", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ success: true, data: mockOverview }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            success: true,
            users: [
              {
                id: "usr_admin_01",
                email: "admin@ironpeakgym.com",
                name: "Alex Rivera",
                role: "ADMIN",
                status: "ACTIVE",
                createdAt: "2026-12-01T08:00:00.000Z",
                updatedAt: "2026-12-01T08:00:00.000Z",
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        )
      );

    render(<DashboardPage session={mockSession} onSignOut={vi.fn()} />);
    await screen.findByText("418");

    fireEvent.click(screen.getByRole("button", { name: /user management/i }));
    expect(await screen.findByRole("heading", { name: /user management/i })).toBeInTheDocument();
  });
});
