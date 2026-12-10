// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { AttendanceRecord, AttendanceStats } from "../shared/types/attendance";
import { AttendancePage } from "../client/src/pages/AttendancePage";

const seededRecords: AttendanceRecord[] = [
  {
    id: "att_01",
    memberId: "mem_01",
    memberName: "Maya Lin",
    date: "2026-12-09",
    checkInTime: "07:15 AM",
    status: "checked-in",
    trainerName: "Jordan Lee",
    notes: "HIIT morning session",
  },
  {
    id: "att_02",
    memberId: "mem_02",
    memberName: "Devon Brooks",
    date: "2026-12-09",
    checkInTime: "08:05 AM",
    checkOutTime: "09:20 AM",
    status: "checked-out",
    trainerName: "Marcus Vance",
  },
];

const seededStats: AttendanceStats = {
  totalToday: 2,
  currentlyCheckedIn: 1,
  checkedOutToday: 1,
};

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("AttendancePage", () => {
  it("loads attendance records, displays stats, and filters by search", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({ success: true, records: seededRecords, stats: seededStats }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );

    render(<AttendancePage token="mock.token" />);

    expect(await screen.findByText("Maya Lin")).toBeInTheDocument();
    expect(screen.getByText("Devon Brooks")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/search attendance/i), { target: { value: "Maya" } });
    expect(screen.getByText("Maya Lin")).toBeInTheDocument();
    expect(screen.queryByText("Devon Brooks")).not.toBeInTheDocument();
  });

  it("checks in a new member and checks out an active member", async () => {
    const newRecord: AttendanceRecord = {
      id: "att_03",
      memberId: "mem_09",
      memberName: "Noah Chen",
      date: "2026-12-09",
      checkInTime: "10:00 AM",
      status: "checked-in",
    };

    const checkedOutMaya: AttendanceRecord = {
      ...seededRecords[0],
      checkOutTime: "10:15 AM",
      status: "checked-out",
    };

    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ success: true, records: seededRecords, stats: seededStats }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        )
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            success: true,
            record: newRecord,
            stats: { totalToday: 3, currentlyCheckedIn: 2, checkedOutToday: 1 },
          }),
          { status: 201, headers: { "Content-Type": "application/json" } }
        )
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            success: true,
            record: checkedOutMaya,
            stats: { totalToday: 3, currentlyCheckedIn: 1, checkedOutToday: 2 },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        )
      );

    render(<AttendancePage token="mock.token" />);
    await screen.findByText("Maya Lin");

    fireEvent.click(screen.getByRole("button", { name: /\+ check in member/i }));
    fireEvent.change(screen.getByLabelText(/member id/i), { target: { value: "mem_09" } });
    fireEvent.change(screen.getByLabelText(/member name/i), { target: { value: "Noah Chen" } });
    fireEvent.click(screen.getByRole("button", { name: /confirm check-in/i }));

    expect(await screen.findByText("Noah Chen")).toBeInTheDocument();

    const checkOutButtons = screen.getAllByRole("button", { name: /check out/i });
    fireEvent.click(checkOutButtons[1]);

    await waitFor(() => {
      expect(screen.getByText("10:15 AM")).toBeInTheDocument();
    });
  });
});
