// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Trainer } from "../shared/types/trainers";
import { TrainersManagementPage } from "../client/src/pages/TrainersManagementPage";

const seededTrainers: Trainer[] = [
  {
    id: "trn_01",
    name: "Jordan Lee",
    email: "jordan.lee@ironpeakgym.com",
    phone: "555-0201",
    specialty: "HIIT & Conditioning",
    certifications: ["NASM-CPT", "CPR/AED"],
    hourlyRate: 75,
    rating: 4.9,
    availability: [
      { day: "MON", startTime: "07:00", endTime: "15:00", available: true },
      { day: "TUE", startTime: "07:00", endTime: "15:00", available: false },
    ],
    status: "ACTIVE",
    hireDate: "2024-06-15",
    updatedAt: "2026-12-01T08:00:00.000Z",
  },
  {
    id: "trn_02",
    name: "Elena Rostova",
    email: "elena.rostova@ironpeakgym.com",
    phone: "555-0229",
    specialty: "Mobility & Recovery",
    certifications: ["ACE-CPT", "RYT-200"],
    hourlyRate: 70,
    rating: 4.7,
    availability: [
      { day: "TUE", startTime: "10:00", endTime: "17:00", available: true },
    ],
    status: "ON_LEAVE",
    hireDate: "2025-04-03",
    updatedAt: "2026-12-01T08:00:00.000Z",
  },
];

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("TrainersManagementPage", () => {
  it("loads trainers, displays rate/rating/certs, filters by search, and opens detail view", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(JSON.stringify({ success: true, trainers: seededTrainers }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );

    render(<TrainersManagementPage token="mock.token" />);

    expect(await screen.findByText("Jordan Lee")).toBeInTheDocument();
    expect(screen.getByText("$75/hr")).toBeInTheDocument();
    expect(screen.getByText("★ 4.9")).toBeInTheDocument();
    expect(screen.getByText("NASM-CPT")).toBeInTheDocument();

    const viewButtons = screen.getAllByRole("button", { name: /^view$/i });
    fireEvent.click(viewButtons[0]);
    expect(screen.getByLabelText(/trainer profile detail/i)).toBeInTheDocument();
    expect(screen.getByText("07:00 – 15:00")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /^close$/i }));
    expect(screen.queryByLabelText(/trainer profile detail/i)).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/search trainers/i), { target: { value: "RYT-200" } });
    expect(screen.queryByText("Jordan Lee")).not.toBeInTheDocument();
    expect(screen.getByText("Elena Rostova")).toBeInTheDocument();
  });

  it("creates and deletes a trainer", async () => {
    const newTrainer: Trainer = {
      id: "trn_03",
      name: "Samira Patel",
      email: "samira@ironpeakgym.com",
      phone: "555-0277",
      specialty: "Strength & Power",
      certifications: ["CSCS"],
      hourlyRate: 85,
      rating: 4.8,
      availability: [{ day: "MON", startTime: "08:00", endTime: "16:00", available: true }],
      status: "ACTIVE",
      hireDate: "2026-12-07",
      updatedAt: "2026-12-07T08:00:00.000Z",
    };

    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ success: true, trainers: seededTrainers }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ success: true, trainer: newTrainer }), {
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

    render(<TrainersManagementPage token="mock.token" />);
    await screen.findByText("Jordan Lee");

    fireEvent.click(screen.getByRole("button", { name: /\+ add trainer/i }));
    fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: "Samira Patel" } });
    fireEvent.change(screen.getByLabelText(/^email$/i), {
      target: { value: "samira@ironpeakgym.com" },
    });
    fireEvent.change(screen.getByLabelText(/^phone$/i), { target: { value: "555-0277" } });
    fireEvent.change(screen.getByLabelText(/specialty/i), {
      target: { value: "Strength & Power" },
    });
    fireEvent.click(screen.getByRole("button", { name: /create trainer/i }));

    expect(await screen.findByText("Samira Patel")).toBeInTheDocument();

    const deleteButtons = screen.getAllByRole("button", { name: /delete/i });
    fireEvent.click(deleteButtons[0]);

    await waitFor(() => {
      expect(screen.queryByText("Samira Patel")).not.toBeInTheDocument();
    });
  });
});
