// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Payment } from "../shared/types/payments";
import { PaymentPage } from "../client/src/pages/PaymentPage";

const seededPayments: Payment[] = [
  {
    id: "pay_01",
    memberId: "mem_01",
    memberName: "Maya Lin",
    amount: 149,
    plan: "ELITE",
    method: "CARD",
    status: "PAID",
    paidAt: "2026-12-01T09:15:00.000Z",
    createdAt: "2026-12-01T09:15:00.000Z",
  },
  {
    id: "pay_02",
    memberId: "mem_03",
    memberName: "Sofia Alvarez",
    amount: 49,
    plan: "BASIC",
    method: "CASH",
    status: "PENDING",
    paidAt: "2026-12-05T11:00:00.000Z",
    createdAt: "2026-12-05T11:00:00.000Z",
  },
];

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("PaymentPage", () => {
  it("loads payments, displays totals, and filters by search", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(JSON.stringify({ success: true, payments: seededPayments }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );

    render(<PaymentPage token="mock.token" />);

    expect(await screen.findByText("Maya Lin")).toBeInTheDocument();
    expect(screen.getByText("$149")).toBeInTheDocument();
    expect(screen.getByText("$49")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/search payments/i), { target: { value: "Sofia" } });
    expect(screen.queryByText("Maya Lin")).not.toBeInTheDocument();
    expect(screen.getByText("Sofia Alvarez")).toBeInTheDocument();
  });

  it("records a new payment and updates pending status to paid", async () => {
    const newPayment: Payment = {
      id: "pay_03",
      memberId: "mem_05",
      memberName: "Noah Chen",
      amount: 89,
      plan: "PRO",
      method: "CARD",
      status: "PAID",
      paidAt: "2026-12-07T08:00:00.000Z",
      createdAt: "2026-12-07T08:00:00.000Z",
    };

    const markedPaid: Payment = { ...seededPayments[1], status: "PAID" };

    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ success: true, payments: seededPayments }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ success: true, payment: newPayment }), {
          status: 201,
          headers: { "Content-Type": "application/json" },
        })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ success: true, payment: markedPaid }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      );

    render(<PaymentPage token="mock.token" />);
    await screen.findByText("Maya Lin");

    fireEvent.click(screen.getByRole("button", { name: /\+ record payment/i }));
    fireEvent.change(screen.getByLabelText(/member id/i), { target: { value: "mem_05" } });
    fireEvent.change(screen.getByLabelText(/member name/i), { target: { value: "Noah Chen" } });
    fireEvent.click(screen.getByRole("button", { name: /submit payment/i }));

    expect(await screen.findByText("Noah Chen")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /mark paid/i }));
    await waitFor(() => {
      expect(screen.queryByRole("button", { name: /mark paid/i })).not.toBeInTheDocument();
    });
  });
});
