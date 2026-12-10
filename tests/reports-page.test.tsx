// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ReportsSummary } from "../shared/types/reports";
import { ReportsPage } from "../client/src/pages/ReportsPage";

const mockSummary: ReportsSummary = {
  range: "30D",
  generatedAt: "2026-12-07T08:00:00.000Z",
  totalRevenue: 238,
  pendingRevenue: 49,
  totalMembers: 4,
  activeMembers: 2,
  avgClassUtilizationPct: 80,
  revenueByPlan: [
    { plan: "BASIC", revenue: 0, transactions: 0 },
    { plan: "PRO", revenue: 89, transactions: 1 },
    { plan: "ELITE", revenue: 149, transactions: 1 },
  ],
  membershipBreakdown: [
    { status: "ACTIVE", count: 2 },
    { status: "PAUSED", count: 1 },
    { status: "EXPIRED", count: 1 },
  ],
  classUtilization: [
    {
      id: "cls_hiit_01",
      name: "HIIT Metabolic Burn",
      trainer: "Jordan Lee",
      enrolled: 18,
      capacity: 20,
      utilizationPct: 90,
    },
  ],
};

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("ReportsPage", () => {
  it("loads and renders report KPIs, plan breakdown, and class utilization", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(JSON.stringify({ success: true, data: mockSummary }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );

    render(<ReportsPage token="mock.token" />);

    expect(await screen.findByText("$238")).toBeInTheDocument();
    expect(screen.getByText("$49")).toBeInTheDocument();
    expect(screen.getByText("2 / 4")).toBeInTheDocument();
    expect(screen.getByText("80%")).toBeInTheDocument();
    expect(screen.getByText(/HIIT Metabolic Burn/i)).toBeInTheDocument();
  });

  it("re-fetches report summary when switching date range", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ success: true, data: mockSummary }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ success: true, data: { ...mockSummary, range: "7D" } }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      );

    render(<ReportsPage token="mock.token" />);
    await screen.findByText("$238");

    fireEvent.click(screen.getByRole("button", { name: "7D" }));

    await waitFor(() => {
      expect(fetchSpy).toHaveBeenCalledTimes(2);
    });
    expect(fetchSpy.mock.calls[1][0]).toContain("range=7D");
  });
});
